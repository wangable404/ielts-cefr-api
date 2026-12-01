const Router = require("express");
const router = new Router();
const testController = require("../controllers/testController");
const authMiddleware = require("../middleware/middleware");

router.post("/generate/article", testController.generateArticle);
router.get('/:type/article', testController.getArticleType)
router.post("/generate/flashcards", testController.generateFlashcards);
router.get('/:type/flashcards', testController.getFlashcardType)
router.post("/generate/grammar-test", testController.generateGrammarTest);
router.get('/:type/grammar-test', testController.getGrammarTestType)
router.post("/generate/speaking-question", testController.generateSpeakingQuestion);
router.get('/:type/speaking-question', testController.getSpeakingQuestionType)
router.get('/user/:userId/speaking-question', testController.getByUserSpeakingQuestion)
router.post("/:type/upload/speaking-question", authMiddleware, testController.uploadSpeaking);

module.exports = router;