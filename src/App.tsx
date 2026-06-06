import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ShoppingBag,
  User,
  Heart,
  ShieldCheck,
  Plus,
  Minus,
  Trash2,
  X,
  Sparkles,
  ChevronRight,
  Info,
  Check,
  Search,
  BookOpen,
  MapPin,
  HelpCircle,
  Menu,
  HeartHandshake,
  Camera,
  Upload
} from "lucide-react";
import { PRODUCTS } from "./data";
import { Product, CartItem } from "./types";
import AIAdvisor from "./components/AIAdvisor";

export default function App() {
  // Navigation states
  const [activeCategory, setActiveCategory] = useState<"all" | "freeze" | "daily" | "functional">("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Interactive UI states
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isIntroModalOpen, setIsIntroModalOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<"form" | "success">("form");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // User custom images persistence (allows replacing images)
  const [customImages, setCustomImages] = useState({
    logo: "/src/assets/images/regenerated_image_1780737894895.png",
    hero: "/hero_banner_shiba.png",
    chicken: "/chicken_breast.png",
    supplies: "/src/assets/images/daily_supplies.png",
    supplements: "/src/assets/images/functional_supplements.png",
    banner: "https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1600&auto=format&fit=crop",
  });

  const [customProductImages, setCustomProductImages] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pawpaw_custom_images");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setCustomImages(prev => ({ ...prev, ...parsed }));
        }
      }
    } catch (e) {
      console.error("Failed to load custom images", e);
    }

    try {
      const savedProductImgs = localStorage.getItem("pawpaw_custom_product_images");
      if (savedProductImgs) {
        const parsedProductImgs = JSON.parse(savedProductImgs);
        if (parsedProductImgs && typeof parsedProductImgs === "object" && !Array.isArray(parsedProductImgs)) {
          setCustomProductImages(parsedProductImgs);
        }
      }
    } catch (e) {
      console.error("Failed to load custom product images", e);
    }
  }, []);

  const handleImageChange = (key: "logo" | "hero" | "chicken" | "supplies" | "supplements" | "banner", file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === "string") {
        const resultVal = e.target.result;
        setCustomImages(prev => {
          const updated = { ...prev, [key]: resultVal };
          try {
            localStorage.setItem("pawpaw_custom_images", JSON.stringify(updated));
          } catch (err) {
            console.warn("Storage quota exceeded or storage disabled. Custom image not persisted permanently.", err);
          }
          return updated;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProductImageChange = (productId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === "string") {
        const resultVal = e.target.result;
        setCustomProductImages(prev => {
          const updated = { ...prev, [productId]: resultVal };
          try {
            localStorage.setItem("pawpaw_custom_product_images", JSON.stringify(updated));
          } catch (err) {
            console.warn("Storage quota exceeded or storage disabled. Product image not persisted permanently.", err);
          }
          return updated;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  // Checkout Form
  const [shippingForm, setShippingForm] = useState({
    name: "",
    phone: "",
    address: "",
    notes: ""
  });

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("pawpaw_cart");
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        } else {
          setCart([]);
        }
      }
    } catch (e) {
      console.error("Failed to parse cart history", e);
      setCart([]);
    }
  }, []);

  // Save cart to localStorage
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    try {
      localStorage.setItem("pawpaw_cart", JSON.stringify(newCart));
    } catch (e) {
      console.warn("Storage quota exceeded or storage disabled. Cart changes not permanently saved.", e);
    }
  };

  const handleAddToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      const updated = cart.map(item =>
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      );
      saveCart(updated);
    } else {
      saveCart([...cart, { product, quantity: 1 }]);
    }
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    const updated = cart
      .map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return { ...item, quantity: newQty };
        }
        return item;
      })
      .filter(item => item.quantity > 0);
    saveCart(updated);
  };

  const handleRemoveFromCart = (productId: string) => {
    const updated = cart.filter(item => item.product.id !== productId);
    saveCart(updated);
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!shippingForm.name.trim() || !shippingForm.phone.trim() || !shippingForm.address.trim()) {
      setCheckoutError("请填写完整的收货信息。");
      return;
    }
    // Success flow
    setCheckoutError(null);
    setCheckoutStep("success");
    saveCart([]); // clear cart
  };

  // Calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingFee = cartSubtotal > 150 ? 0 : cartSubtotal === 0 ? 0 : 15;
  const cartTotal = cartSubtotal + shippingFee;
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Filtered Products
  const filteredProducts = PRODUCTS.filter(product => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.englishName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-brand-text-main flex flex-col font-sans selection:bg-brand-primary/10 selection:text-brand-primary">
      {/* HEADER / NAVIGATION */}
      <header className="sticky top-0 z-40 bg-[#fbf9f5]/90 backdrop-blur-md border-b border-brand-gray-light/20 transition-all duration-300">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="relative group flex items-center gap-2">
            <img 
              src={customImages.logo} 
              alt="PawPaw Logo" 
              className="h-16 md:h-18 w-auto object-contain transition-all duration-300 group-hover:scale-105 group-hover:opacity-95"
            />
            {/* Hover replace indicator */}
            <div className="absolute -inset-1 rounded bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
              <Camera className="w-3.5 h-3.5 text-[#535845]/70" />
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageChange("logo", file);
              }}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
              title="更换 Logo"
            />
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-10">
            <button
              onClick={() => { setActiveCategory("all"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}
              className={`text-sm font-medium tracking-wide transition-colors ${activeCategory === "all" ? "text-brand-primary font-semibold" : "text-[#666666] hover:text-brand-primary"}`}
            >
              全部产品
            </button>
            <button
              onClick={() => { setActiveCategory("freeze"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}
              className={`text-sm font-medium tracking-wide transition-colors ${activeCategory === "freeze" ? "text-brand-primary font-semibold" : "text-[#666666] hover:text-brand-primary"}`}
            >
              冻干系列
            </button>
            <button
              onClick={() => { setActiveCategory("daily"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}
              className={`text-sm font-medium tracking-wide transition-colors ${activeCategory === "daily" ? "text-brand-primary font-semibold" : "text-[#666666] hover:text-brand-primary"}`}
            >
              日常护理
            </button>
            <a
              href="#ai-advisor"
              className="text-sm font-medium tracking-wide text-[#666666] hover:text-brand-primary flex items-center gap-1 transition-colors"
            >
              <span>AI 营养家</span>
              <Sparkles className="w-3.5 h-3.5 text-brand-accent-rust fill-brand-accent-rust animate-pulse" />
            </a>
            <a
              href="#brand-philosophy"
              className="text-sm font-medium tracking-wide text-[#666666] hover:text-brand-primary transition-colors"
            >
              品牌理念
            </a>
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-4">
            {/* Search toggler */}
            <div className="relative hidden sm:block">
              <input
                type="text"
                placeholder="搜索纯净好物..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="bg-[#efeeea] hover:bg-[#eae8e4] focus:bg-white border-none py-1.5 pl-8 pr-3 text-xs rounded-full transition-all focus:ring-1 focus:ring-brand-primary outline-none text-brand-text-main w-40 focus:w-56"
              />
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-gray-500" />
            </div>

            {/* AI Floating Link Icon */}
            <a
              href="#ai-advisor"
              title="一键诊断爱宠体质"
              className="p-2 rounded-full hover:bg-brand-surface-container transition-colors relative group"
            >
              <Sparkles className="w-5 h-5 text-brand-primary" />
              <span className="absolute bottom-[-32px] left-1/2 -translate-x-1/2 bg-brand-primary text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xs pointer-events-none">
                AI 营养测试
              </span>
            </a>

            {/* Shopping Bag Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="p-2 rounded-full hover:bg-brand-surface-container transition-all relative group"
              id="shopping-bag-icon"
            >
              <ShoppingBag className="w-5 h-5 text-[#333333] transition-transform group-hover:scale-105" />
              {cartItemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-accent-rust text-white text-[10px] font-bold w-4.5 h-4.5 flex items-center justify-center rounded-full transform scale-90">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* User Profile Info Button */}
            <button
              onClick={() => setIsIntroModalOpen(true)}
              className="p-2 rounded-full hover:bg-brand-surface-container transition-all"
              id="user-profile-icon"
            >
              <User className="w-5 h-5 text-[#333333]" />
            </button>

            {/* Mobile Menu Toggler */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full hover:bg-brand-surface-container transition-all"
            >
              <Menu className="w-5 h-5 text-[#333333]" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#fbf9f5] border-t border-brand-gray-light/20 overflow-hidden"
            >
              <div className="px-6 py-4 flex flex-col gap-3.5">
                <div className="relative w-full mb-2">
                  <input
                    type="text"
                    placeholder="搜索纯净好物..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-[#efeeea] border-none py-2 pl-9 pr-3 text-xs rounded-lg text-brand-text-main outline-none focus:ring-1 focus:ring-brand-primary"
                  />
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" />
                </div>
                <button
                  onClick={() => { setActiveCategory("all"); setMobileMenuOpen(false); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}
                  className="text-xs font-semibold text-left text-brand-text-main py-1 border-b border-brand-gray-light/10"
                >
                  全部产品
                </button>
                <button
                  onClick={() => { setActiveCategory("freeze"); setMobileMenuOpen(false); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}
                  className="text-xs font-semibold text-left text-brand-text-main py-1 border-b border-brand-gray-light/10"
                >
                  冻干系列
                </button>
                <button
                  onClick={() => { setActiveCategory("daily"); setMobileMenuOpen(false); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}
                  className="text-xs font-semibold text-left text-brand-text-main py-1 border-b border-brand-gray-light/10"
                >
                  日常护理
                </button>
                <a
                  href="#ai-advisor"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-semibold py-1 border-b border-brand-gray-light/10 text-brand-primary flex items-center gap-1"
                >
                  <span>AI 营养家定制</span>
                  <Sparkles className="w-3 h-3 text-brand-accent-rust" />
                </a>
                <a
                  href="#brand-philosophy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-semibold py-1 text-[#666666]"
                >
                  品牌理念
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION */}
      <section className="relative bg-[#eae8e4] overflow-hidden flex items-center py-20 sm:py-32 md:py-40 lg:py-52 xl:py-64 min-h-[550px] md:min-h-[680px] lg:min-h-[840px]">
        {/* Abstract light texture */}
        <div className="absolute inset-0 bg-radial-gradient from-white/30 via-transparent to-transparent opacity-80 pointer-events-none"></div>
        {/* Soft background photography mask mock */}
        <div className="absolute inset-0 w-full h-full group overflow-hidden pointer-events-auto cursor-pointer">
          <img
            src={customImages.hero}
            alt="Warm pet lifestyle banner background"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-left-bottom min-w-full min-h-full max-w-none max-h-none transition-transform duration-700 group-hover:scale-[1.01]"
          />
          {/* Hover replacement overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2 text-white text-sm font-semibold z-10">
            <div className="p-3 rounded-full bg-white/20 backdrop-blur-md shadow-md border border-white/30 transform scale-90 group-hover:scale-100 transition-transform duration-300">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <span>点击更换背景图片</span>
            <span className="text-[10px] text-white/70 font-light">支持 PNG, JPG, WebP 等主流格式</span>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageChange("hero", file);
            }}
            className="absolute inset-0 opacity-0 cursor-pointer z-20"
            title="更换背景图片"
          />
          {/* Subtle vignette gradient */}
          <div className="absolute inset-0 bg-gradient-to-b lg:bg-gradient-to-r from-[#eae8e4] via-[#eae8e4]/95 lg:via-[#eae8e4]/80 to-[#eae8e4]/45 lg:to-transparent pointer-events-none z-10"></div>
        </div>

        <div 
          className="max-w-[1440px] mx-auto px-6 lg:px-16 w-full relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          style={{ textDecorationLine: 'none', fontStyle: 'normal', fontWeight: 'bold', fontFamily: 'Arial' }}
        >
          <div className="lg:col-span-7 pr-4">
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight text-brand-text-main leading-[1.1] mb-6 animate-fade-in">
              Made For Better<br />
              Companionship.
            </h1>
            <p className="text-xl sm:text-2xl font-semibold text-[#6B705C] mb-2 font-noto">
              为更好地陪伴而生。
            </p>
            <p className="text-sm sm:text-base text-brand-on-surface-variant max-w-sm leading-relaxed font-light mb-8 font-noto">
              精选天然宠物零食与用品，让陪伴更安心。我们致力于以极简的设计与天然原材，回应爱宠沉甸甸的告白。
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" })}
                className="bg-brand-primary hover:bg-brand-primary-container text-white text-xs font-semibold tracking-wider uppercase py-3.5 px-8 rounded transition-all duration-300 shadow-sm hover:translate-y-[-1px] cursor-pointer"
              >
                立即探索
              </button>
              <a
                href="#ai-advisor"
                className="bg-white/80 hover:bg-white text-brand-primary border border-brand-primary/10 text-xs font-semibold tracking-wider uppercase py-3.5 px-6 rounded transition-all duration-300 flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                测测爱宠体质
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CORE CAPABILITIES (4 pillars) */}
      <section className="bg-white py-12 border-b border-brand-gray-light/20 relative z-10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="flex flex-col items-center text-center group">
              <div className="w-12 h-12 rounded-full bg-brand-surface-container flex items-center justify-center text-brand-primary mb-4 transition-all duration-300 group-hover:scale-105 group-hover:bg-[#dce6ca]">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-[#333333] mb-1">天然原料</h3>
              <p className="text-xs text-[#666666] font-light">优质草本 天然萃取</p>
            </div>

            <div className="flex flex-col items-center text-center group">
              <div className="w-12 h-12 rounded-full bg-brand-surface-container flex items-center justify-center text-brand-primary mb-4 transition-all duration-300 group-hover:scale-105 group-hover:bg-[#dce6ca]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-[#333333] mb-1">安心品质</h3>
              <p className="text-xs text-[#666666] font-light">纯净品质 检测全透明</p>
            </div>

            <div className="flex flex-col items-center text-center group">
              <div className="w-12 h-12 rounded-full bg-brand-surface-container flex items-center justify-center text-brand-primary mb-4 transition-all duration-300 group-hover:scale-105 group-hover:bg-[#dce6ca]">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-[#333333] mb-1">每日陪伴</h3>
              <p className="text-xs text-[#666666] font-light">科学能量 每日不间断</p>
            </div>

            <div className="flex flex-col items-center text-center group">
              <div className="w-12 h-12 rounded-full bg-brand-surface-container flex items-center justify-center text-brand-primary mb-4 transition-all duration-300 group-hover:scale-105 group-hover:bg-[#dce6ca]">
                <User className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-[#333333] mb-1">为爱设计</h3>
              <p className="text-xs text-[#666666] font-light">暖心细节 极简家居感</p>
            </div>
          </div>
        </div>
      </section>

      {/* GRID CATEGORIES (3 layouts split) */}
      <section className="py-20 bg-[#fbf9f5]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Big Left Card */}
            <div className="lg:col-span-8 bg-[#efeeea] rounded-xl overflow-hidden relative min-h-[460px] flex flex-col justify-end p-8 sm:p-12 group">
              <div className="absolute inset-0 overflow-hidden cursor-pointer">
                <img
                  src={customImages.chicken}
                  alt="Freeze dried chicken breast"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1b1c1a] via-[#1b1c1a]/45 to-transparent z-10"></div>
                {/* Hover replacement option */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-1.5 text-white text-xs font-semibold z-20">
                  <div className="p-2 rounded-full bg-white/25 backdrop-blur-md border border-white/20 transform scale-90 group-hover:scale-100 transition-transform duration-300">
                    <Camera className="w-4 h-4 text-white" />
                  </div>
                  <span>更换图片</span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageChange("chicken", file);
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer z-30"
                  title="更换商品图片"
                />
              </div>
              <div className="relative z-10 text-white max-w-sm">
                <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-2">明星冻干鸡胸肉</h3>
                <p className="text-[#bfbfbf] text-xs font-light mb-6 tracking-wide leading-relaxed">
                  低温真空冷冻锁鲜，100%全肉纯原材。保留鲜美原肉芬芳与营养结构，是明星级伴侣伴餐点心。
                </p>
                <button
                  onClick={() => { setActiveCategory("freeze"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}
                  className="bg-white text-brand-primary hover:bg-[#eae8e4] text-[11px] font-bold tracking-wider uppercase py-2.5 px-5 rounded transition-transform"
                >
                  冻干系列
                </button>
              </div>
            </div>

            {/* Right stacked cards */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              
              {/* Daily supplies card */}
              <div className="bg-[#eae8e4] rounded-xl overflow-hidden relative flex-1 min-h-[218px] flex flex-col justify-end p-8 group">
                <div className="absolute inset-0 cursor-pointer overflow-hidden">
                  <img
                    src={customImages.supplies}
                    alt="Tailored cotton-linen daily supplies"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1b1c1a] via-[#1b1c1a]/45 to-transparent z-10"></div>
                  {/* Hover replacement option */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-1.5 text-white text-xs font-semibold z-20">
                    <Camera className="w-4 h-4 text-white" />
                    <span>更换图片</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageChange("supplies", file);
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer z-30"
                    title="更换随身用品图片"
                  />
                </div>
                <div className="relative z-10 text-white">
                  <h3 className="text-lg font-semibold mb-1">高定家庭美学常备</h3>
                  <p className="text-xs text-[#dcdcdc] font-light mb-4">棉麻编制拉力牵引与陶瓷防滑餐托，温润日常护理。</p>
                  <button
                    onClick={() => { setActiveCategory("daily"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}
                    className="text-[10px] font-semibold text-white tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                  >
                    <span>日常用品</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Functional snacks card */}
              <div className="bg-[#e4e2de] rounded-xl overflow-hidden relative flex-1 min-h-[218px] flex flex-col justify-end p-8 group">
                <div className="absolute inset-0 cursor-pointer overflow-hidden">
                  <img
                    src={customImages.supplements}
                    alt="Functional supplements and dental care"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1b1c1a] via-[#1b1c1a]/45 to-transparent z-10"></div>
                  {/* Hover replacement option */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-1.5 text-white text-xs font-semibold z-20">
                    <Camera className="w-4 h-4 text-white" />
                    <span>更换图片</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageChange("supplements", file);
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer z-30"
                    title="更换功能营养图片"
                  />
                </div>
                <div className="relative z-10 text-white">
                  <h3 className="text-lg font-semibold mb-1">专研定向功能营养</h3>
                  <p className="text-xs text-[#dcdcdc] font-light mb-4">鱼油、益生菌、强骨钙片与高纤维洁齿棒，科学锁鲜精准呵护。</p>
                  <button
                    onClick={() => { setActiveCategory("functional"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}
                    className="text-[10px] font-semibold text-white tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                  >
                    <span>功能营养</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* PRODUCTS CATALOG SECTION */}
      <section id="shop" className="py-20 bg-white scroll-mt-10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
          
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between border-b border-brand-gray-light/30 pb-6 mb-10 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-brand-text-main">
                精选推荐
              </h2>
              <p className="text-sm text-brand-on-surface-variant font-light mt-1">
                为您的伙伴精选挚爱
              </p>
            </div>
            
            {/* Filter buttons */}
            <div className="flex flex-wrap gap-2.5">
              {[
                { key: "all", label: "全部产品" },
                { key: "freeze", label: "冻干系列" },
                { key: "daily", label: "日常用品" },
                { key: "functional", label: "功能营养" }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveCategory(tab.key as any)}
                  className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-all rounded ${
                    activeCategory === tab.key
                      ? "bg-brand-primary text-white"
                      : "bg-[#fbf9f5] hover:bg-[#eae8e4] text-brand-on-surface-variant border border-brand-gray-light/20"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map(product => (
                <div
                  key={product.id}
                  className="bg-white rounded-xl hover:-translate-y-1 hover:shadow-xs transition-all duration-300 flex flex-col group overflow-hidden"
                >
                  {/* Photo area with zoom mask */}
                  <div className="relative aspect-square overflow-hidden bg-brand-surface-low rounded-lg group/img">
                    <img
                      src={customProductImages[product.id] || product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="bg-brand-secondary text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-wide uppercase shadow-xs">
                        {product.tag}
                      </span>
                    </div>
                    {/* Dark mask overlay quick action buttons */}
                    <div className="absolute inset-0 bg-[#30312e]/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4 gap-2">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="bg-white hover:bg-brand-brand-surface text-brand-text-main text-[10px] font-semibold tracking-wider uppercase py-2 px-4 rounded-full shadow-md transition-all active:scale-95 z-10"
                      >
                        详情了解
                      </button>
                    </div>
                    {/* Dynamic replacement uploader overlay */}
                    <div className="absolute top-3 right-3 z-20 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300">
                      <div className="bg-white hover:bg-[#eae8e4] backdrop-blur-md p-2 rounded-full shadow-md text-brand-primary transition-all relative flex items-center justify-center cursor-pointer">
                        <Camera className="w-3.5 h-3.5 text-brand-primary" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleProductImageChange(product.id, file);
                          }}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          title="更换此商品配图"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Info area */}
                  <div className="pt-4 flex flex-col flex-1">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-brand-text-main group-hover:text-brand-primary transition-colors line-clamp-1">
                          {product.name}
                        </h3>
                        <p className="text-[10px] tracking-wider text-brand-on-surface-variant font-medium mt-0.5 uppercase">
                          {product.englishName}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-brand-primary">
                        ¥{product.price}
                      </span>
                    </div>
                    <p className="text-xs text-[#666666] font-light line-clamp-2 mt-2 select-none leading-relaxed">
                      {product.description}
                    </p>
                    
                    {/* Add to Cart instant buttons */}
                    <div className="mt-4 pt-4 border-t border-brand-gray-light/10 flex items-center justify-between">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="text-[10px] font-bold tracking-wider text-[#666666] hover:text-brand-primary flex items-center gap-0.5 transition-colors uppercase"
                      >
                        产品参数
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          handleAddToCart(product);
                          setIsCartOpen(true);
                        }}
                        className="bg-brand-primary hover:bg-brand-primary-container text-white py-1.5 px-4 rounded text-[10px] font-semibold tracking-wider uppercase transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        添加加购
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center border border-dashed border-brand-gray-light rounded-xl max-w-md mx-auto">
              <Search className="w-8 h-8 text-brand-gray-light mx-auto mb-3" />
              <p className="text-xs text-brand-on-surface-variant font-medium">没有找到符合关键词的好物。</p>
              <button
                onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}
                className="mt-3 text-xs text-brand-primary font-bold underline"
              >
                重置查看全部
              </button>
            </div>
          )}

        </div>
      </section>

      {/* AI ADVISOR PORTAL INTEGRATED AS THE HEALTH ENGINE */}
      <AIAdvisor 
        onAddToCart={handleAddToCart} 
        onOpenCart={() => setIsCartOpen(true)} 
        customProductImages={customProductImages}
        onProductImageChange={handleProductImageChange}
      />

      {/* WHY CHOOSE PAWPAW (4 blocks editorial column) */}
      <section id="brand-philosophy" className="py-24 bg-white border-t border-brand-gray-light/20 scroll-mt-10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-semibold tracking-tight text-brand-text-main">
              为什么选择 PawPaw
            </h2>
            <p className="text-sm text-brand-on-surface-variant font-light mt-2 max-w-md mx-auto">
              用心陪伴的真谛：健康，是与生俱来的权利
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-[#fbf9f5] rounded-lg p-8 border border-brand-gray-light/10 relative overflow-hidden transition-all duration-300 hover:border-brand-primary/20">
              <div className="text-5xl font-extrabold text-[#eae8e4] tracking-wider mb-4 leading-none">01</div>
              <h3 className="text-sm font-semibold tracking-wide text-brand-primary uppercase mb-2">天然原料</h3>
              <p className="text-xs text-brand-on-surface-variant leading-relaxed font-light">
                坚持使用可溯源的天然食材与环保面料，拒绝任何化学添加剂或不必要的诱食剂，全意温和。
              </p>
            </div>

            <div className="bg-[#fbf9f5] rounded-lg p-8 border border-brand-gray-light/10 relative overflow-hidden transition-all duration-300 hover:border-brand-primary/20">
              <div className="text-5xl font-extrabold text-[#eae8e4] tracking-wider mb-4 leading-none">02</div>
              <h3 className="text-sm font-semibold tracking-wide text-brand-primary uppercase mb-2">安全检测</h3>
              <p className="text-xs text-brand-on-surface-variant leading-relaxed font-light">
                每一批次产品都必须经过严格的多项国家实验室级检测和公示。我们承诺成分无水分，透明即是尊重。
              </p>
            </div>

            <div className="bg-[#fbf9f5] rounded-lg p-8 border border-brand-gray-light/10 relative overflow-hidden transition-all duration-300 hover:border-brand-primary/20">
              <div className="text-5xl font-extrabold text-[#eae8e4] tracking-wider mb-4 leading-none">03</div>
              <h3 className="text-sm font-semibold tracking-wide text-brand-primary uppercase mb-2">适口性佳</h3>
              <p className="text-xs text-brand-on-surface-variant leading-relaxed font-light">
                结合最严谨的低温萃取锁鲜，不搞油腻重咸，通过成百上千次的精细温和口味测试，寻找美味的黄金平衡。
              </p>
            </div>

            <div className="bg-[#fbf9f5] rounded-lg p-8 border border-brand-gray-light/10 relative overflow-hidden transition-all duration-300 hover:border-brand-primary/20">
              <div className="text-5xl font-extrabold text-[#eae8e4] tracking-wider mb-4 leading-none">04</div>
              <h3 className="text-sm font-semibold tracking-wide text-brand-primary uppercase mb-2">精选供应链</h3>
              <p className="text-xs text-brand-on-surface-variant leading-relaxed font-light">
                深度连线全球顶级生态牧场和环保原材织造基地。掌控从原皮、纯肉块配料至成品封装的每一个关键细节。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ACCENT HIGH LEGIBILITY QUOTE BANNER */}
      <section className="relative h-[480px] bg-brand-primary py-12 flex items-center justify-center overflow-hidden group/banner">
        <div className="absolute inset-0 z-0 cursor-pointer pointer-events-auto">
          <img
            src={customImages.banner}
            alt="Companion pet deep emotion"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-25 filter brightness-95 saturate-75 contrast-110 transition-transform duration-700 group-hover/banner:scale-[1.01]"
          />
          {/* Hover replacement option for Quote Banner */}
          <div className="absolute inset-0 bg-black/45 opacity-0 group-hover/banner:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2 text-white text-xs font-semibold z-10 pointer-events-none">
            <div className="p-2 rounded-full bg-white/25 backdrop-blur-md border border-white/20 transform scale-90 group-hover/banner:scale-100 transition-transform duration-300">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <span>更换静谧底图</span>
            <span className="text-[10px] text-white/70 font-light">建议上传高分辨率自然氛围图</span>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageChange("banner", file);
            }}
            className="absolute inset-0 opacity-0 cursor-pointer z-20"
            title="更换静谧底图"
          />
          <div className="absolute inset-0 bg-[#535845]/45 pointer-events-none z-0"></div>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center text-white space-y-6">
          <Sparkles className="w-8 h-8 text-[#eff4db] mx-auto animate-bounce mb-2" />
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight leading-snug">
            陪伴，是无声的告白
          </h2>
          <p className="text-xs sm:text-sm text-[#eff4db] leading-relaxed max-w-md mx-auto font-light tracking-wider">
            在平凡的每一天，给最忠诚的朋友一份不平凡的爱。PawPaw 以最朴拙的极简美学和最诚实的天然能量，始终陪伴在左右。
          </p>
          <div className="w-16 h-[1px] bg-white/30 mx-auto"></div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="py-24 bg-[#fbf9f5] border-t border-brand-gray-light/25 text-center">
        <div className="max-w-[1440px] mx-auto px-6">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-brand-text-main mb-6">
            开启更美好的陪伴旅程
          </h2>
          <button
            onClick={() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" })}
            className="bg-brand-primary hover:bg-brand-primary-container text-white py-3.5 px-10 rounded text-xs font-semibold tracking-wider uppercase transition-all shadow-sm hover:translate-y-[-1px] cursor-pointer"
          >
            探索更多产品
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#f5f3ef] border-t border-brand-gray-light/30 pt-16 pb-8 text-[#333333]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16 grid grid-cols-1 md:grid-cols-12 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-1.5">
              <img 
                src={customImages.logo} 
                alt="PawPaw Logo" 
                className="h-9 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-brand-on-surface-variant leading-relaxed max-w-xs font-light">
              为您忠诚的伙伴提供更有品质的生活。灵感源于自然，专为现代高阶家居生活和爱宠定制设计。
            </p>
            <div className="flex gap-2">
              <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-bold px-2 py-1 rounded">
                源于自然
              </span>
              <span className="text-[10px] bg-brand-secondary/10 text-brand-secondary font-bold px-2 py-1 rounded">
                有机认证
              </span>
            </div>
          </div>

          {/* Quick links columns */}
          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div>
              <h4 className="text-[10px] uppercase font-bold tracking-widest text-[#666666] mb-4">关于 PawPaw</h4>
              <ul className="space-y-2.5 text-xs">
                <li><button onClick={() => { setActiveCategory("freeze"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }} className="text-[#646464] hover:text-brand-primary">冻干系列</button></li>
                <li><button onClick={() => { setActiveCategory("daily"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }} className="text-[#646464] hover:text-brand-primary">日常用品</button></li>
                <li><button onClick={() => { setActiveCategory("functional"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }} className="text-[#646464] hover:text-brand-primary">功能营养</button></li>
                <li><span className="text-[#9a9a9a] cursor-not-allowed">新品上市 (即将推出)</span></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] uppercase font-bold tracking-widest text-[#666666] mb-4">联系我们</h4>
              <ul className="space-y-2.5 text-xs">
                <li><a href="#brand-philosophy" className="text-[#646464] hover:text-brand-primary">我们的故事</a></li>
                <li><span className="text-[#9a9a9a] cursor-not-allowed">零售合作网点</span></li>
                <li><a href="mailto:alerr1210@gmail.com" className="text-[#646464] hover:text-brand-primary">定制客服邮箱</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] uppercase font-bold tracking-widest text-[#666666] mb-4">服务支持</h4>
              <ul className="space-y-2.5 text-xs text-[#646464]">
                <li><a href="#" className="hover:text-brand-primary">免责及隐私政策</a></li>
                <li><a href="#" className="hover:text-brand-primary">配送与闪电退换</a></li>
                <li><button onClick={() => setIsCartOpen(true)} className="hover:text-brand-primary flex items-center gap-1">
                  <span>我的购物车</span>
                  <ShoppingBag className="w-3 h-3 text-[#333]" />
                </button></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom credits */}
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16 border-t border-brand-gray-light/20 pt-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-brand-on-surface-variant font-light gap-2.5">
          <p>© {new Date().getFullYear()} PAWPAW. 保留所有权利。为您的伙伴提供更有品质的生活。</p>
          <div className="flex gap-4">
            <span className="font-semibold text-brand-primary">源于自然</span>
            <span className="font-semibold text-brand-primary">有机认证</span>
          </div>
        </div>
      </footer>


      {/* INTERACTIVE COMPONENT: SHOPPING CART SLIDE DRAWER */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-black/50"
            />

            {/* Content Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-brand-gray-light/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-brand-primary" />
                  <h3 className="font-semibold text-sm tracking-wide text-brand-text-main">
                    我的加购袋 ({cartItemCount})
                  </h3>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-full hover:bg-brand-surface-container transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Items Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length > 0 ? (
                  cart.map(item => (
                    <div key={item.product.id} className="flex gap-4 items-center pb-4 border-b border-brand-gray-light/10">
                      <div className="relative w-16 h-16 rounded overflow-hidden flex-none bg-brand-surface-low group/cart-img cursor-pointer">
                        <img
                          src={customProductImages[item.product.id] || item.product.image}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform group-hover/cart-img:scale-105"
                        />
                        {/* Hover uploader layer */}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/cart-img:opacity-100 transition-opacity flex items-center justify-center pointer-events-none z-10">
                          <Camera className="w-3.5 h-3.5 text-white" />
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleProductImageChange(item.product.id, file);
                          }}
                          className="absolute inset-0 opacity-0 cursor-pointer z-20"
                          title="更换配图"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-brand-text-main truncate">{item.product.name}</h4>
                        <p className="text-[10px] text-brand-on-surface-variant font-medium mt-0.5">¥{item.product.price}</p>
                        
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => handleUpdateQuantity(item.product.id, -1)}
                            className="p-1 rounded-full border border-brand-gray-light/45 hover:bg-brand-surface-low transition-colors"
                          >
                            <Minus className="w-2.5 h-2.5 text-gray-600" />
                          </button>
                          <span className="text-xs select-none font-bold text-brand-primary px-1.5">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item.product.id, 1)}
                            className="p-1 rounded-full border border-brand-gray-light/45 hover:bg-brand-surface-low transition-colors"
                          >
                            <Plus className="w-2.5 h-2.5 text-gray-600" />
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveFromCart(item.product.id)}
                        className="p-1.5 rounded-full hover:bg-brand-accent-rust/10 text-gray-400 hover:text-brand-accent-rust transition-colors"
                        title="移出"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center py-12">
                    <ShoppingBag className="w-10 h-10 text-brand-gray-light mb-3" />
                    <p className="text-xs text-brand-on-surface-variant font-medium">您的加购袋是空的。</p>
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="mt-4 bg-brand-primary text-white text-[10px] font-semibold tracking-wider uppercase py-2 px-6 rounded hover:bg-brand-primary-container"
                    >
                      前去选购产品
                    </button>
                  </div>
                )}
              </div>

              {/* Footer Checkout Summary */}
              {cart.length > 0 && (
                <div className="p-6 bg-[#fbf9f5] border-t border-brand-gray-light/20 space-y-4">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-brand-on-surface-variant">
                      <span>单品小计</span>
                      <span>¥{cartSubtotal}</span>
                    </div>
                    <div className="flex justify-between text-brand-on-surface-variant">
                      <span>绿色包装与配送 
                        <span className="text-[10px] text-gray-400 block sm:inline sm:ml-1">(满 ¥150 包邮)</span>
                      </span>
                      <span>{shippingFee === 0 ? "免运费" : `¥${shippingFee}`}</span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold text-brand-text-main pt-1 border-t border-brand-gray-light/10">
                      <span>应付总计</span>
                      <span className="text-brand-primary text-base font-bold">¥{cartTotal}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutOpen(true);
                      setCheckoutStep("form");
                      setCheckoutError(null);
                    }}
                    className="w-full bg-brand-primary hover:bg-brand-primary-container text-white py-3 rounded text-xs font-semibold tracking-wider uppercase transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    结算并配送
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* COMPONENT: PRODUCT DETAIL VIEW DIALOG MODAL */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-[#1b1c1a]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-xl max-w-2xl w-full relative z-10 overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
            >
              {/* Product illustration */}
              <div className="w-full md:w-1/2 bg-brand-surface-low relative aspect-square md:aspect-auto group/modal-img overflow-hidden">
                <img
                  src={customProductImages[selectedProduct.id] || selectedProduct.image}
                  alt={selectedProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-103"
                />
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 left-4 md:hidden bg-white/80 p-1.5 rounded-full z-20"
                >
                  <X className="w-4 h-4 text-brand-text-main" />
                </button>
                {/* Hover overlay for modal image */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/modal-img:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-white text-xs pointer-events-none z-10">
                  <Camera className="w-5 h-5 text-white" />
                  <span>点击更换商品图片</span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleProductImageChange(selectedProduct.id, file);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                  title="更换此商品配图"
                />
              </div>

              {/* Product information contents */}
              <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[10px] font-bold tracking-widest text-brand-secondary bg-brand-secondary/10 px-2 py-0.5 rounded uppercase">
                        {selectedProduct.tag}
                      </span>
                      <h3 className="text-lg font-semibold text-brand-text-main mt-1.5">
                        {selectedProduct.name}
                      </h3>
                      <p className="text-[10px] tracking-wider text-brand-on-surface-variant uppercase mt-0.5">
                        {selectedProduct.englishName}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedProduct(null)}
                      className="hidden md:block p-1 rounded-full hover:bg-brand-surface-container transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  <div className="text-xl font-bold text-brand-primary">
                    ¥{selectedProduct.price}
                  </div>

                  <div className="space-y-3 pt-2 text-xs border-t border-brand-gray-light/15">
                    <div>
                      <h5 className="font-semibold text-brand-primary">产品描述</h5>
                      <p className="text-[#646464] font-light leading-relaxed mt-1">
                        {selectedProduct.description}
                      </p>
                    </div>

                    <div>
                      <h5 className="font-semibold text-brand-primary">产品喂养建白</h5>
                      <ul className="list-disc pl-4 text-[#646464] font-light space-y-1 mt-1">
                        <li>适合所有阶段爱犬或猫咪。</li>
                        <li>建议作为全阶营养辅食、奖励性互动零食，或撕碎加入温水让爱宠补水。</li>
                        <li>请放置于避光干燥处，开启后请尽快密封食用完成。</li>
                      </ul>
                    </div>

                    <div>
                      <h5 className="font-semibold text-brand-primary">极简原材健康理念</h5>
                      <p className="text-[#646464] font-light mt-1">
                        100% 原始单一配方，无额外无机盐或诱导剂，重现爱宠在狂野自然中的原始渴望。
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-brand-gray-light/15 flex gap-3">
                  <button
                    onClick={() => {
                      handleAddToCart(selectedProduct);
                      setSelectedProduct(null);
                      setIsCartOpen(true);
                    }}
                    className="flex-1 bg-brand-primary hover:bg-brand-primary-container text-white py-2.5 px-4 rounded text-xs font-semibold tracking-wider uppercase transition-all shadow-xs flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    立即加购一袋
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* INTERACTIVE COMPONENT: CHECKOUT MODAL FLOW */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute inset-0 bg-[#1b1c1a]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-xl max-w-md w-full relative z-10 overflow-hidden shadow-2xl p-6 md:p-8"
            >
              <div className="flex justify-between items-center pb-4 border-b border-brand-gray-light/20 mb-6">
                <h3 className="font-semibold text-base text-brand-text-main flex items-center gap-1.5">
                  <Check className="w-5 h-5 text-brand-secondary" />
                  PawPaw 订单安全收发处
                </h3>
                <button
                  onClick={() => setIsCheckoutOpen(false)}
                  className="p-1 rounded-full hover:bg-brand-surface-container transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {checkoutStep === "form" ? (
                <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                  {checkoutError && (
                    <div className="p-3 bg-brand-accent-rust/10 border border-brand-accent-rust/20 rounded text-xs text-brand-accent-rust leading-relaxed">
                      {checkoutError}
                    </div>
                  )}

                  <div className="p-3 bg-brand-surface rounded-lg border border-brand-primary/10 text-[10px] text-brand-secondary leading-normal flex gap-1.5">
                    <Info className="w-4 h-4 text-brand-secondary flex-none" />
                    <span>应付总计 <strong>¥{cartTotal}</strong>，我们将通过高规格防震自降解纸盒安全寄出。</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold tracking-wider text-brand-primary uppercase mb-1">
                      收货人姓名
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="您的姓名"
                      value={shippingForm.name}
                      onChange={e => setShippingForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-[#fbf9f5] border-b border-brand-gray-light focus:border-brand-primary py-2 px-3 text-xs rounded-t"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold tracking-wider text-brand-primary uppercase mb-1">
                      联系电话
                    </label>
                    <input
                      required
                      type="tel"
                      placeholder="能正常接收短信通知的手机号"
                      value={shippingForm.phone}
                      onChange={e => setShippingForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full bg-[#fbf9f5] border-b border-brand-gray-light focus:border-brand-primary py-2 px-3 text-xs rounded-t"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold tracking-wider text-brand-primary uppercase mb-1">
                      详细地址
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="省份、城市、街道和门牌号"
                      value={shippingForm.address}
                      onChange={e => setShippingForm(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full bg-[#fbf9f5] border-b border-brand-gray-light focus:border-brand-primary py-2 px-3 text-xs rounded-t"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold tracking-wider text-brand-primary uppercase mb-1">
                      特殊备注 (选填)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="如：放快递柜、周末派送等"
                      value={shippingForm.notes}
                      onChange={e => setShippingForm(prev => ({ ...prev, notes: e.target.value }))}
                      className="w-full bg-[#fbf9f5] border-b border-brand-gray-light focus:border-brand-primary py-2 px-3 text-xs rounded-t resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-brand-primary hover:bg-brand-primary-container text-white py-3 rounded text-xs font-semibold tracking-wider uppercase transition-colors pt-3"
                  >
                    确认下单，静候自然好礼
                  </button>
                </form>
              ) : (
                <div className="text-center py-6 space-y-4">
                  <div className="w-14 h-14 bg-brand-secondary/10 rounded-full flex items-center justify-center text-brand-secondary mx-auto">
                    <Check className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-base font-semibold text-brand-text-main">
                      伙伴的礼物，已打包就绪！
                    </h4>
                    <p className="text-xs text-brand-on-surface-variant font-light mt-1 max-w-sm mx-auto leading-relaxed">
                      亲爱的 <strong>{shippingForm.name}</strong>，我们已收到您订购的天然配方礼物。PawPaw 正在精心复核封装原料，将最温柔的生活陪伴安全送出。
                    </p>
                  </div>

                  <div className="bg-brand-surface p-4 rounded text-[11px] text-[#666] text-left space-y-1">
                    <p><strong>收件地址：</strong>{shippingForm.address}</p>
                    <p><strong>收件电话：</strong>{shippingForm.phone}</p>
                    {shippingForm.notes && <p><strong>收件备注：</strong>{shippingForm.notes}</p>}
                  </div>

                  <button
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      setShippingForm({ name: "", phone: "", address: "", notes: "" });
                    }}
                    className="w-full bg-brand-primary hover:bg-brand-primary-container text-white py-2.5 rounded text-xs font-semibold tracking-wider uppercase transition-all"
                  >
                    继续遨游品牌好物
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* USER PROFILE INFORMATIVE MODAL (Satisfying User Email and Account Metadata) */}
      <AnimatePresence>
        {isIntroModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsIntroModalOpen(false)}
              className="absolute inset-0 bg-[#1b1c1a]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-xl max-w-md w-full relative z-10 overflow-hidden shadow-2xl p-6"
            >
              <div className="flex justify-between items-center pb-4 border-b border-brand-gray-light/20 mb-5">
                <h3 className="font-semibold text-sm tracking-wide text-brand-primary flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  温煦相连 • 会员通行证
                </h3>
                <button
                  onClick={() => setIsIntroModalOpen(false)}
                  className="p-1 rounded-full hover:bg-brand-surface-container transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 bg-brand-surface p-4 rounded-lg border border-brand-primary/10">
                  <div className="w-10 h-10 rounded-full bg-brand-primary text-white flex items-center justify-center text-sm font-semibold">
                    A
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-brand-text-main">
                      alerr1210@gmail.com
                    </h4>
                    <p className="text-[10px] text-brand-secondary font-medium tracking-wide uppercase mt-0.5">
                      黄金星级护伴金卡会员 (ACTIVE)
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <h5 className="font-semibold text-brand-primary">我的会员专享福利</h5>
                  <ul className="list-disc pl-4 text-brand-on-surface-variant font-light space-y-1 leading-relaxed">
                    <li>全场满 ¥150 即自动派发专属极简防爆纸盒免费配送。</li>
                    <li>免费无限次试用 <strong>PawPaw AI 宠物营养实验室</strong> 量身定制喂养指南。</li>
                    <li>专享客服 1 对 1 科学养宠咨询（工作时间 9:00 - 18:00）。</li>
                  </ul>
                </div>

                <div className="pt-3 border-t border-brand-gray-light/10 text-center text-[10px] text-gray-400">
                  当前连接时间：{new Date().toLocaleDateString("zh-CN")} • 感谢您的支持
                </div>

                <button
                  onClick={() => setIsIntroModalOpen(false)}
                  className="w-full bg-brand-primary hover:bg-brand-primary-container text-white py-2.5 rounded text-xs font-semibold tracking-wider uppercase transition-all"
                >
                  关闭
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
