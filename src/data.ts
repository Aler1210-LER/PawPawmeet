import { Product } from "./types";

export const PRODUCTS: Product[] = [
  {
    id: "chicken-breast",
    name: "天然散养冻干鸡胸肉",
    englishName: "FREEZE-DRIED CHICKEN BREAST",
    price: 98,
    category: "freeze",
    tag: "冻干系列",
    description: "选用高品质鲜散养鸡胸肉，-40℃真空超低温双离心锁鲜技术，保留高膳食纤维维他命与丰富微量元素。高优质高蛋白、零谷物添加，让爱宠每一餐都重现自然活力。",
    image: "/chicken_breast.png"
  },
  {
    id: "daily-kit",
    name: "高定棉麻日常护理套装",
    englishName: "TAILORED DAILY CARE KIT",
    price: 268,
    category: "daily",
    tag: "日常用品",
    description: "内含高品质防滑陶瓷碗、舒适柔软的100%有机棉麻牵引套装、定制枫木按摩鬃毛梳与抗菌吸水巾，将温柔守护细节化、高雅融入家居美学。",
    image: "/src/assets/images/daily_supplies.png"
  },
  {
    id: "wool-nest",
    name: "手工羊毛编织窝",
    englishName: "HANDWOVEN WOOL NEST",
    price: 399,
    category: "daily",
    tag: "日常用品",
    description: "选用高品质天然新西兰羊毛，传统手工经纬编织，温润亲肤，极简美学，打造深度释压的睡眠空间。",
    image: "https://images.unsplash.com/photo-1541599540903-216a46ca1ad0?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: "cod-freeze",
    name: "深海鳕鱼冻干",
    englishName: "DEEP SEA COD FREEZE-DRIED",
    price: 89,
    category: "freeze",
    tag: "冻干系列",
    description: "选用纯净深海鳕鱼，-40℃智能真空冷冻干燥技术锁鲜，保留98%天然高蛋白与Omega-3不饱和脂肪酸，呵护皮肤屏障，美毛固色。",
    image: "https://images.unsplash.com/photo-1615678815958-5910c6811c25?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: "linen-toy",
    name: "有机亚麻磨牙玩具",
    englishName: "ORGANIC LINEN CHEW TOYS",
    price: 128,
    category: "daily",
    tag: "日常用品",
    description: "纯天然有机亚麻纤维手工缠绕缝制，耐磨耐咬，在撕咬中自然清洁爱宠牙齿、舒缓压力、减少焦虑。",
    image: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: "meat-patty",
    name: "冻干主食肉饼",
    englishName: "FREEZE-DRIED RAW MEAT PATTY",
    price: 159,
    category: "freeze",
    tag: "冻干系列",
    description: "95%高肉高骨高内脏黄金配比，复原野外猎食天性。全价全期主食营养，温水复水即食，更易消化吸收。",
    image: "https://images.unsplash.com/photo-1589924691126-0430297f38df?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: "goat-probiotics",
    name: "功能性益生菌羊奶片",
    englishName: "PROBIOTICS GOAT MILK TABLETS",
    price: 69,
    category: "functional",
    tag: "功能营养",
    description: "富含5百亿活性益生菌，高浓缩奶黄金，专研微胶囊包埋技术直达肠脑轴。强健娇嫩肠胃，告别软便挑食。",
    image: "https://images.unsplash.com/photo-1548767797-d8c844163c4c?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: "dental-chews",
    name: "高纤维植物洁齿棒",
    englishName: "NATURAL FIBER DENTAL CHEWS",
    price: 78,
    category: "functional",
    tag: "功能营养",
    description: "添加天然粗纤维与高纯度植物抑菌成分，十字星孔微磨砂物理洁齿结构，摩擦牙结石、健齿清新口气、温和易消化。",
    image: "/src/assets/images/functional_supplements.png"
  },
  {
    id: "calcium-tablets",
    name: "浓缩有机牛乳强骨钙片",
    englishName: "MILK CALCIUM CHEWABLE TABLETS",
    price: 95,
    category: "functional",
    tag: "功能营养",
    description: "选用温和水解乳清钙，黄金钙磷2:1配比易吸收，深度加持爱宠骨骼发育、强韧骨密度与关节韧带系统。",
    image: "/src/assets/images/functional_supplements.png"
  },
  {
    id: "salmon-oil",
    name: "高营养深海三文鱼油",
    englishName: "PURE DEEP SEA SALMON OIL",
    price: 119,
    category: "functional",
    tag: "功能营养",
    description: "冰岛纯净海域野生三文鱼，第一道物理冷压初榨。高浓度DHA与EPA成分，深度滋养肌肤，改善瘙痒掉毛，令毛发柔亮生辉。",
    image: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?q=80&w=800&auto=format&fit=crop"
  }
];

export const CONCERNS = [
  "毛发枯燥 / 掉毛重",
  "消化不良 / 娇嫩易软便",
  "挑食厌食 / 食欲不佳",
  "关节受压 / 骨骼磨损",
  "泪痕明显 / 易上火",
  "焦躁不安 / 敏感焦虑"
];
