// 人教版 Grade 6 英语单词表 (前100个核心词汇)
// 来源: 人教版小学英语六年级上册/下册

const VOCABULARY = [
    // Unit 1 - 日常活动
    { word: "museum", meaning: "博物馆", difficulty: 2 },
    { word: "bookstore", meaning: "书店", difficulty: 2 },
    { word: "cinema", meaning: "电影院", difficulty: 2 },
    { word: "hospital", meaning: "医院", difficulty: 2 },
    { word: "science", meaning: "科学", difficulty: 2 },
    { word: "straight", meaning: "笔直地", difficulty: 2 },
    { word: "crossing", meaning: "十字路口", difficulty: 2 },
    { word: "turn", meaning: "转弯", difficulty: 1 },
    { word: "left", meaning: "左", difficulty: 1 },
    { word: "right", meaning: "右", difficulty: 1 },

    // Unit 2 - 交通方式
    { word: "foot", meaning: "脚", difficulty: 1 },
    { word: "bus", meaning: "公共汽车", difficulty: 1 },
    { word: "plane", meaning: "飞机", difficulty: 1 },
    { word: "taxi", meaning: "出租车", difficulty: 1 },
    { word: "ship", meaning: "船", difficulty: 1 },
    { word: "subway", meaning: "地铁", difficulty: 2 },
    { word: "train", meaning: "火车", difficulty: 1 },
    { word: "slow", meaning: "慢的", difficulty: 1 },
    { word: "down", meaning: "减少; 降低", difficulty: 1 },
    { word: "slow down", meaning: "慢下来", difficulty: 2 },

    // Unit 3 - 假期活动
    { word: "visit", meaning: "拜访", difficulty: 2 },
    { word: "film", meaning: "电影", difficulty: 1 },
    { word: "see a film", meaning: "看电影", difficulty: 2 },
    { word: "trip", meaning: "旅行", difficulty: 1 },
    { word: "take a trip", meaning: "去旅行", difficulty: 2 },
    { word: "supermarket", meaning: "超市", difficulty: 3 },
    { word: "evening", meaning: "晚上", difficulty: 2 },
    { word: "tonight", meaning: "今晚", difficulty: 2 },
    { word: "next week", meaning: "下周", difficulty: 2 },
    { word: "dictionary", meaning: "词典", difficulty: 3 },

    // Unit 4 - 爱好
    { word: "dance", meaning: "跳舞", difficulty: 1 },
    { word: "sing", meaning: "唱歌", difficulty: 1 },
    { word: "story", meaning: "故事", difficulty: 1 },
    { word: "read stories", meaning: "读故事", difficulty: 2 },
    { word: "kung fu", meaning: "功夫", difficulty: 1 },
    { word: "do kung fu", meaning: "练功夫", difficulty: 2 },
    { word: "cook", meaning: "烹饪", difficulty: 1 },
    { word: "puzzle", meaning: "谜", difficulty: 2 },
    { word: "hiking", meaning: "远足", difficulty: 2 },
    { word: "pen pal", meaning: "笔友", difficulty: 2 },

    // Unit 5 - 职业
    { word: "factory", meaning: "工厂", difficulty: 2 },
    { word: "worker", meaning: "工人", difficulty: 2 },
    { word: "postman", meaning: "邮递员", difficulty: 2 },
    { word: "businessman", meaning: "商人", difficulty: 3 },
    { word: "police", meaning: "警察", difficulty: 2 },
    { word: "officer", meaning: "官员", difficulty: 2 },
    { word: "fisherman", meaning: "渔民", difficulty: 2 },
    { word: "scientist", meaning: "科学家", difficulty: 3 },
    { word: "pilot", meaning: "飞行员", difficulty: 2 },
    { word: "coach", meaning: "教练", difficulty: 2 },

    // Unit 6 - 情绪
    { word: "angry", meaning: "生气的", difficulty: 2 },
    { word: "afraid", meaning: "害怕", difficulty: 2 },
    { word: "sad", meaning: "难过的", difficulty: 1 },
    { word: "worried", meaning: "担心的", difficulty: 2 },
    { word: "happy", meaning: "高兴的", difficulty: 1 },
    { word: "see a doctor", meaning: "看病", difficulty: 3 },
    { word: "wear", meaning: "穿", difficulty: 1 },
    { word: "more", meaning: "更多的", difficulty: 1 },
    { word: "deep", meaning: "深的", difficulty: 1 },
    { word: "breath", meaning: "呼吸", difficulty: 1 },

    // Unit 7 - 自然
    { word: "forest", meaning: "森林", difficulty: 2 },
    { word: "river", meaning: "河", difficulty: 1 },
    { word: "lake", meaning: "湖泊", difficulty: 1 },
    { word: "mountain", meaning: "高山", difficulty: 2 },
    { word: "hill", meaning: "山丘", difficulty: 1 },
    { word: "tree", meaning: "树", difficulty: 1 },
    { word: "bridge", meaning: "桥", difficulty: 1 },
    { word: "building", meaning: "建筑物", difficulty: 2 },
    { word: "village", meaning: "村庄", difficulty: 2 },
    { word: "city", meaning: "城市", difficulty: 1 },

    // Unit 8 - 节日/活动
    { word: "vacation", meaning: "假期", difficulty: 2 },
    { word: "National Day", meaning: "国庆日", difficulty: 2 },
    { word: "Great Wall", meaning: "长城", difficulty: 2 },
    { word: "summer", meaning: "夏天", difficulty: 2 },
    { word: "winter", meaning: "冬天", difficulty: 2 },
    { word: "autumn", meaning: "秋天", difficulty: 2 },
    { word: "spring", meaning: "春天", difficulty: 2 },
    { word: "season", meaning: "季节", difficulty: 2 },
    { word: "picnic", meaning: "野餐", difficulty: 2 },
    { word: "pick", meaning: "采摘", difficulty: 1 },

    // Unit 9 - 学校生活
    { word: "library", meaning: "图书馆", difficulty: 2 },
    { word: "playground", meaning: "操场", difficulty: 2 },
    { word: "computer", meaning: "计算机", difficulty: 2 },
    { word: "homework", meaning: "作业", difficulty: 2 },
    { word: "classroom", meaning: "教室", difficulty: 2 },
    { word: "student", meaning: "学生", difficulty: 2 },
    { word: "teacher", meaning: "教师", difficulty: 2 },
    { word: "school", meaning: "学校", difficulty: 1 },
    { word: "lesson", meaning: "课", difficulty: 2 },
    { word: "subject", meaning: "科目", difficulty: 2 }
];

// 工具函数
const VocabularyUtils = {
    // 获取指定数量的随机单词
    getRandomWords(count = 10) {
        const shuffled = [...VOCABULARY].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, count);
    },

    // 按难度筛选单词
    getWordsByDifficulty(difficulty, count = 10) {
        const filtered = VOCABULARY.filter(w => w.difficulty <= difficulty);
        const shuffled = [...filtered].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, count);
    },

    // 将单词拆分为字母数组 (处理空格)
    getLetters(word) {
        return word.toLowerCase().replace(/\s/g, '').split('');
    },

    // 格式化显示 (保留空格)
    formatDisplay(word) {
        return word.toUpperCase();
    }
};
