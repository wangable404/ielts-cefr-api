const { Sequelize } = require("sequelize");
const ApiError = require("../error/ApiError");
const fs = require("fs");
const uuid = require("uuid");
const path = require("path");
const {
  Article,
  Flashcard,
  GrammarTest,
  SpeakingQuestion,
  SpeakingTestQuestion,
  SpeakingTest,
} = require("../models/model");
const {
  generateArticle,
  generateFlashcards,
  generateGrammarTest,
  generateSpeakingQuestions,
} = require("../services/ai");

class TestController {
  async generateArticle(req, res, next) {
    try {
      const { type } = req.body;
      if (!type) {
        return next(ApiError.badRequest("type обязателен"));
      }

      const aiData = await generateArticle(type);

      const article = await Article.create({
        type,
        text: aiData.text,
        translation: aiData.translation,
        vocabulary: aiData.vocabulary,
      });

      return res.json(article);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async getArticleType(req, res, next) {
    try {
      const { type } = req.params;

      const article = await Article.findOne({
        where: { type },
        order: Sequelize.literal("RANDOM()"),
      });

      return res.json(article);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async generateFlashcards(req, res, next) {
    try {
      const { type } = req.body;
      if (!type) {
        return next(ApiError.badRequest("type обязателен"));
      }

      const data = await generateFlashcards(type);

      const cardsToSave = data.cards.map((card) => ({
        type,
        questionA: card.question.a,
        questionB: card.question.b,
        correctAnswer: card.answer.correct,
        translation: card.answer.translation,
        explanation: card.answer.explanation,
      }));

      const createdCards = await Flashcard.bulkCreate(cardsToSave);

      return res.json(createdCards);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async getFlashcardType(req, res, next) {
    try {
      const { type } = req.params;

      const cards = await Flashcard.findAll({
        where: { type },
        order: Sequelize.literal("RANDOM()"),
        limit: 5,
      });

      return res.json(cards);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async generateGrammarTest(req, res, next) {
    try {
      const { type } = req.body;

      if (!type) {
        return next(ApiError.badRequest("type обязателен"));
      }

      const data = await generateGrammarTest(type);

      const test = data.questions.map((question) => ({
        type,
        question: question.question,
        options: question.options,
        correct: question.correct,
      }));

      const tests = await GrammarTest.bulkCreate(test);

      return res.json(tests);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async getGrammarTestType(req, res, next) {
    try {
      const { type } = req.params;

      const tests = await GrammarTest.findAll({
        where: { type },
        order: Sequelize.literal("RANDOM()"),
        limit: 5,
      });

      return res.json(tests);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async generateSpeakingQuestion(req, res, next) {
    try {
      const { type } = req.body;

      if (!type) {
        return next(ApiError.badRequest("type обязателен"));
      }

      const data = await generateSpeakingQuestions(type);

      const test = data.questions.map((question) => ({
        type,
        question: question.question,
        category: question.category,
      }));

      const tests = await SpeakingQuestion.bulkCreate(test);

      return res.json(tests);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async getSpeakingQuestionType(req, res, next) {
    try {
      const { type } = req.params;

      const tests = await SpeakingQuestion.findAll({
        where: { type },
        order: Sequelize.literal("RANDOM()"),
        limit: 5,
      });

      return res.json(tests);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async uploadSpeaking(req, res, next) {
    try {
      const { type } = req.params;

      if (!type) {
        return next(ApiError.badRequest("type обязателен"));
      }

      if (!req.files) {
        return next(ApiError.badRequest("Файлы не отправлены"));
      }

      const userId = req.user?.id;

      if (!userId) {
        return next(ApiError.forbidden("Пользователь не авторизован"));
      }

      const speakingTest = await SpeakingTest.create({
        type,
        userId,
      });

      const uploadDir = path.resolve(
        __dirname,
        "..",
        "uploads",
        speakingTest.id,
      );

      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const questions = [];

      Object.keys(req.body).forEach((key) => {
        if (key.startsWith("questions[")) {
          const match = key.match(/questions\[(\d+)\]\[(\w+)\]/);

          if (match) {
            const index = match[1];
            const field = match[2];

            if (!questions[index]) questions[index] = {};
            questions[index][field] = req.body[key];
          }
        }
      });

      const testQuestions = [];

      for (const key in req.files) {
        const file = req.files[key];
        const questionNumber = parseInt(key.split("_")[1], 10);

        const fileName = `${uuid.v4()}.webm`;
        const filePath = path.join(uploadDir, fileName);

        await file.mv(filePath);

        const questionMeta = questions[questionNumber - 1];

        if (!questionMeta) continue;

        testQuestions.push({
          speakingTestId: speakingTest.id,
          speakingQuestionId: questionMeta.id,
          audio_path: `/uploads/${speakingTest.id}/${fileName}`,
        });
      }

      await SpeakingTestQuestion.bulkCreate(testQuestions);

      return res.json({
        success: true,
        testId: speakingTest.id,
        count: testQuestions.length,
      });
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async getByUserSpeakingQuestion(req, res, next) {
    try {
      const { userId } = req.params;
      const test = await SpeakingTest.findAll({
        where: { userId },
        include: { model: SpeakingTestQuestion },
      });
      return res.json(test);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }
}

module.exports = new TestController();
