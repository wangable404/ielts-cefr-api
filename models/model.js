const sequelize = require("../db");
const { DataTypes } = require("sequelize");

const User = sequelize.define("user", {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
  },
  role: {
    type: DataTypes.STRING,
    defaultValue: "USER",
  },
  username: {
    type: DataTypes.STRING,
    unique: true,
  },
});

const Article = sequelize.define("article", {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  type: {
    type: DataTypes.STRING,
  },
  text: {
    type: DataTypes.TEXT,
  },
  translation: {
    type: DataTypes.TEXT,
  },
  vocabulary: {
    type: DataTypes.JSON,
  },
});

const Flashcard = sequelize.define("flashcard", {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  type: DataTypes.STRING,

  questionA: DataTypes.TEXT,
  questionB: DataTypes.TEXT,

  correctAnswer: DataTypes.TEXT,
  translation: DataTypes.TEXT,
  explanation: DataTypes.TEXT,
});

const GrammarTest = sequelize.define("grammar_test", {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  type: {
    type: DataTypes.STRING,
  },
  question: {
    type: DataTypes.TEXT,
  },
  options: {
    type: DataTypes.JSON,
  },
  correct: {
    type: DataTypes.STRING,
  },
});

const SpeakingQuestion = sequelize.define("speaking_question", {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  type: {
    type: DataTypes.STRING,
  },
  question: {
    type: DataTypes.TEXT,
  },
  category: {
    type: DataTypes.STRING,
  },
})

const SpeakingTest = sequelize.define('speaking_test', {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  type: {
    type: DataTypes.STRING,
  },
  userId: {
    type: DataTypes.UUID,
    references: {
      model: User,
      key: 'id'
    }
  }
});

const SpeakingTestQuestion = sequelize.define('speaking_test_question', {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  audio_path: {
    type: DataTypes.STRING,
  },
  speakingQuestionId: {
    type: DataTypes.UUID,
    references: {
      model: SpeakingQuestion,
      key: 'id'
    }
  },
  speakingTestId: {
    type: DataTypes.UUID,
    references: {
      model: SpeakingTest,
      key: 'id'
    }
  }
})

User.hasMany(SpeakingTest, { foreignKey: 'userId' });
SpeakingTest.belongsTo(User, { foreignKey: 'userId' });

SpeakingTest.hasMany(SpeakingTestQuestion, { foreignKey: 'speakingTestId' });
SpeakingTestQuestion.belongsTo(SpeakingTest, { foreignKey: 'speakingTestId' });

SpeakingQuestion.hasMany(SpeakingTestQuestion, { foreignKey: 'speakingQuestionId' });
SpeakingTestQuestion.belongsTo(SpeakingQuestion, { foreignKey: 'speakingQuestionId' });

module.exports = {
  User,
  Article,
  Flashcard,
  GrammarTest,
  SpeakingQuestion,
  SpeakingTest,
  SpeakingTestQuestion
};
