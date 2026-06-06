import { useState, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Loader2, RefreshCw, Check, Plus, ShoppingBag, HelpCircle, Camera } from "lucide-react";
import { CONCERNS, PRODUCTS } from "../data";
import { PetProfile, AdvisorResult, Product } from "../types";

interface AIAdvisorProps {
  onAddToCart: (product: Product) => void;
  onOpenCart: () => void;
  customProductImages: Record<string, string>;
  onProductImageChange: (productId: string, file: File) => void;
}

export default function AIAdvisor({ 
  onAddToCart, 
  onOpenCart,
  customProductImages,
  onProductImageChange
}: AIAdvisorProps) {
  const [profile, setProfile] = useState<PetProfile>({
    petName: "",
    petType: "dog",
    petAge: "",
    petWeight: "",
    petConcerns: [],
    extraQuestion: ""
  });

  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<AdvisorResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const steps = [
    "正在连线 PawPaw AI 营养实验室...",
    "正在评估爱宠生理健康指标与营养所需...",
    "正在自适应匹配黄金比例膳食产品组合...",
    "正在优化配料与量身制定日常作息喂养法案..."
  ];

  const handleToggleConcern = (concern: string) => {
    setProfile(prev => {
      const exists = prev.petConcerns.includes(concern);
      const updated = exists
        ? prev.petConcerns.filter(c => c !== concern)
        : [...prev.petConcerns, concern];
      return { ...prev, petConcerns: updated };
    });
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile.petName.trim()) {
      setError("请填写爱宠的名字，让我们称呼更亲切。");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setLoadingStep(0);

    // Dynamic loading text cycle
    const interval = setInterval(() => {
      setLoadingStep(prev => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1500);

    try {
      const response = await fetch("/api/advisor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(profile)
      });

      if (!response.ok) {
        throw new Error("后台建议服务响应失败，请稍后重试。");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "连线 AI 顾问时遇到偏色问题，请确保已配置 API 密钥或网络通畅。");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  // Find products matching results
  const matchingProducts = result && result.recommendedProductIds && Array.isArray(result.recommendedProductIds)
    ? PRODUCTS.filter(p => result.recommendedProductIds.includes(p.id))
    : [];

  return (
    <section id="ai-advisor" className="py-20 bg-[#f5f3ef] border-t border-brand-gray-light/30">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 rounded-full text-brand-primary text-xs font-semibold tracking-wider uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            PawPaw AI 宠物营养顾问
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-brand-text-main mb-4">
            量身定制，如家一般的贴心呵护
          </h2>
          <p className="text-sm text-brand-on-surface-variant max-w-xl mx-auto leading-relaxed">
            我们的智慧关怀系统通过高级营养参数计算，为您挚爱的伴侣匹配最温和自然的膳食。输入爱宠体况，即刻制定专业级喂养方案。
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-brand-gray-light/20 p-8 md:p-10 transition-all duration-300">
          <AnimatePresence mode="wait">
            {!loading && !result && (
              <motion.form
                key="advisor-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleFormSubmit}
                className="space-y-6"
              >
                {error && (
                  <div className="p-4 bg-brand-accent-rust/10 border border-brand-accent-rust/30 rounded-lg text-brand-accent-rust text-xs leading-relaxed">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold tracking-wider text-brand-primary uppercase mb-2">
                      伴侣姓名
                    </label>
                    <input
                      required
                      type="text"
                      value={profile.petName}
                      onChange={e => setProfile(prev => ({ ...prev, petName: e.target.value }))}
                      placeholder="例如：嘟嘟、Cookie"
                      className="w-full bg-[#fbf9f5] border-b border-brand-gray-light focus:border-brand-primary py-2.5 px-3 text-sm transition-colors text-brand-text-main outline-none focus:outline-none focus:ring-0 rounded-t"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-wider text-brand-primary uppercase mb-2">
                      伴侣种类
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setProfile(prev => ({ ...prev, petType: "dog" }))}
                        className={`py-2 px-4 text-xs font-semibold tracking-wide border rounded transition-all flex items-center justify-center gap-2 ${
                          profile.petType === "dog"
                            ? "bg-brand-primary text-white border-brand-primary"
                            : "bg-[#fbf9f5] border-brand-gray-light/60 hover:bg-brand-surface-container text-brand-on-surface-variant"
                        }`}
                      >
                        🐕 猫冬不避 (汪星人)
                      </button>
                      <button
                        type="button"
                        onClick={() => setProfile(prev => ({ ...prev, petType: "cat" }))}
                        className={`py-2 px-4 text-xs font-semibold tracking-wide border rounded transition-all flex items-center justify-center gap-2 ${
                          profile.petType === "cat"
                            ? "bg-brand-primary text-white border-brand-primary"
                            : "bg-[#fbf9f5] border-brand-gray-light/60 hover:bg-brand-surface-container text-brand-on-surface-variant"
                        }`}
                      >
                        🐈 闲庭信步 (喵星人)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold tracking-wider text-brand-primary uppercase mb-2">
                      年龄阶段
                    </label>
                    <input
                      required
                      type="text"
                      value={profile.petAge}
                      onChange={e => setProfile(prev => ({ ...prev, petAge: e.target.value }))}
                      placeholder="例如：1.5岁、8个月"
                      className="w-full bg-[#fbf9f5] border-b border-brand-gray-light focus:border-brand-primary py-2.5 px-3 text-sm transition-colors text-brand-text-main outline-none focus:outline-none focus:ring-0 rounded-t"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-wider text-brand-primary uppercase mb-2">
                      当期体重
                    </label>
                    <input
                      required
                      type="text"
                      value={profile.petWeight}
                      onChange={e => setProfile(prev => ({ ...prev, petWeight: e.target.value }))}
                      placeholder="例如：4.5 (kg)"
                      className="w-full bg-[#fbf9f5] border-b border-brand-gray-light focus:border-brand-primary py-2.5 px-3 text-sm transition-colors text-brand-text-main outline-none focus:outline-none focus:ring-0 rounded-t"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold tracking-wider text-brand-primary uppercase mb-3">
                    特殊状况 / 关注痛点 (多选)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CONCERNS.map(concern => {
                      const active = profile.petConcerns.includes(concern);
                      return (
                        <button
                          key={concern}
                          type="button"
                          onClick={() => handleToggleConcern(concern)}
                          className={`px-3.5 py-2 text-xs font-medium rounded transition-all ${
                            active
                              ? "bg-brand-secondary text-white shadow-xs"
                              : "bg-brand-surface-low text-brand-on-surface-variant border border-brand-gray-light/40 hover:bg-[#eae8e4]"
                          }`}
                        >
                          {concern}
                          {active && <span className="ml-1 text-[10px]">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold tracking-wider text-brand-primary uppercase mb-2">
                    写下您的额外期望或问题 (选填)
                  </label>
                  <textarea
                    rows={2}
                    value={profile.extraQuestion}
                    onChange={e => setProfile(prev => ({ ...prev, extraQuestion: e.target.value }))}
                    placeholder="例如：最近有点软便，或者毛发干枯，是否有针对性的营养调整方案？"
                    className="w-full bg-[#fbf9f5] border-b border-brand-gray-light focus:border-brand-primary py-2.5 px-3 text-sm transition-colors text-brand-text-main outline-none focus:outline-none focus:ring-0 rounded-t resize-none"
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full bg-brand-primary hover:bg-brand-primary-container text-white py-3 px-6 rounded text-xs font-semibold tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                  >
                    <Sparkles className="w-4 h-4 text-[#eff4db]" />
                    生成个性化伴侣喂养案
                  </button>
                </div>
              </motion.form>
            )}

            {loading && (
              <motion.div
                key="advisor-loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <div className="relative mb-6">
                  <div className="w-16 h-16 border-4 border-brand-secondary/10 border-t-brand-secondary rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-brand-primary animate-pulse" />
                  </div>
                </div>
                <h3 className="text-sm font-semibold tracking-wider text-brand-primary uppercase animate-pulse mb-2">
                  PAWPAW AI LAB
                </h3>
                <p className="text-xs text-brand-on-surface-variant max-w-xs transition-all duration-300">
                  {steps[loadingStep]}
                </p>
              </motion.div>
            )}

            {result && (
              <motion.div
                key="advisor-result"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-8"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-gray-light/30 pb-5 gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-brand-text-main">
                      {profile.petName} 的专属陪伴配方
                    </h3>
                    <p className="text-xs text-brand-on-surface-variant mt-1 font-medium italic">
                      专属定制日期：{new Date().toLocaleDateString("zh-CN")} • 一对一膳食研究级
                    </p>
                  </div>
                  <button
                    onClick={handleReset}
                    className="self-start sm:self-center flex items-center gap-1 text-[11px] font-semibold text-brand-primary hover:text-brand-secondary border border-brand-gray-light/50 hover:bg-brand-surface px-2.5 py-1.5 rounded transition-all uppercase"
                  >
                    <RefreshCw className="w-3 h-3" />
                    重新定制
                  </button>
                </div>

                {/* General Assessment Cards */}
                <div className="bg-brand-surface-low rounded-lg p-5 border-l-4 border-brand-primary">
                  <h4 className="text-xs font-semibold text-brand-primary uppercase mb-2 tracking-wide">
                    健康体态综合分析
                  </h4>
                  <p className="text-xs leading-relaxed text-brand-on-surface mb-3">
                    {result.generalAssessment}
                  </p>
                  <p className="text-xs leading-relaxed text-brand-on-surface-variant font-light border-t border-brand-gray-light/20 pt-3">
                    <span className="font-semibold text-brand-secondary">关于核心痛点：</span>
                    {result.concernAnalysis}
                  </p>
                </div>

                {/* Daily Meal Routine */}
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-brand-primary uppercase mb-3">
                    🕒 专属全作息喂养法案 (24h Routine)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white border border-brand-gray-light/20 rounded p-4">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-brand-accent-rust mb-1.5">
                        🌅 晨间营养
                      </div>
                      <p className="text-xs text-brand-on-surface leading-relaxed font-light">
                        {result.dailyFeedingPlan.morning}
                      </p>
                    </div>
                    <div className="bg-white border border-brand-gray-light/20 rounded p-4">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-brand-primary mb-1.5">
                        ☀️ 午后补充 / 日常互动
                      </div>
                      <p className="text-xs text-brand-on-surface leading-relaxed font-light">
                        {result.dailyFeedingPlan.afternoon}
                      </p>
                    </div>
                    <div className="bg-white border border-brand-gray-light/20 rounded p-4">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-teal-800 mb-1.5">
                        🌙 暮色休眠 / 肠胃修复
                      </div>
                      <p className="text-xs text-brand-on-surface leading-relaxed font-light">
                        {result.dailyFeedingPlan.evening}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Expert Tips */}
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-brand-primary uppercase mb-3">
                    💡 养宠专家私房贴士
                  </h4>
                  <ul className="space-y-2">
                    {result.expertTips.map((tip, idx) => (
                      <li key={idx} className="flex gap-2.5 items-start text-xs text-brand-on-surface leading-relaxed">
                        <span className="flex-none flex items-center justify-center w-5 h-5 rounded-full bg-brand-secondary/10 text-brand-secondary font-bold text-[10px] mt-0.5">
                          0{idx + 1}
                        </span>
                        <span className="font-light">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Recommended Product Showcases */}
                <div className="border-t border-brand-gray-light/20 pt-6">
                  <h4 className="text-xs font-semibold tracking-wider text-brand-primary uppercase mb-1">
                    🛍️ AI 专研推荐匹配
                  </h4>
                  <p className="text-xs text-brand-on-surface-variant font-light mb-4">
                    {result.recommendationReason}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {matchingProducts.length > 0 ? (
                      matchingProducts.map(product => (
                        <div
                          key={product.id}
                          className="flex gap-4 p-4 bg-brand-surface-low rounded-lg border border-brand-gray-light/15 hover:border-brand-primary/20 transition-all duration-200 group/item"
                        >
                          <div className="relative w-16 h-16 rounded overflow-hidden flex-none bg-brand-gray-light/30 group/img cursor-pointer">
                            <img
                              src={customProductImages[product.id] || product.image}
                              alt={product.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform group-hover/img:scale-105"
                            />
                            {/* Hover uploader layer */}
                            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center pointer-events-none z-10">
                              <Camera className="w-4 h-4 text-white" />
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) onProductImageChange(product.id, file);
                              }}
                              className="absolute inset-0 opacity-0 cursor-pointer z-20"
                              title="更换配图"
                            />
                          </div>
                          <div className="flex flex-col justify-between flex-1 min-w-0">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <h5 className="text-xs font-semibold text-brand-text-main truncate group-hover:text-brand-primary transition-colors">
                                  {product.name}
                                </h5>
                                <span className="text-[10px] font-bold text-brand-primary uppercase tracking-wider scale-90 origin-right">
                                  ¥{product.price}
                                </span>
                              </div>
                              <p className="text-[10px] text-brand-on-surface-variant line-clamp-2 mt-1 leading-normal font-light">
                                {product.description}
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                onAddToCart(product);
                                onOpenCart();
                              }}
                              className="mt-2.5 flex items-center justify-center gap-1 bg-brand-primary hover:bg-brand-primary-container text-white py-1 px-2.5 rounded text-[10px] font-semibold tracking-wider uppercase transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                              一键加购
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-brand-on-surface-variant italic col-span-2">
                        定制成功，建议结合日常营养包提供全方位养护。
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
