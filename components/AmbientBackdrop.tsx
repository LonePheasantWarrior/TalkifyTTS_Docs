/**
 * 全站背景：鲜活的云母晕染 —— 静态多色底 + 5 片游走色片 + 一道扫光 + 细颗粒纸感。
 * 固定铺满视口，位于所有内容之下；动态只使用 transform / opacity，
 * 全部在合成器完成，无 JS、无滤镜模糊，移动端也保持轻量。
 */
export function AmbientBackdrop() {
  return (
    <div aria-hidden className="tf-ambient">
      <div className="tf-ambient__glow tf-ambient__glow--lime" />
      <div className="tf-ambient__glow tf-ambient__glow--amber" />
      <div className="tf-ambient__glow tf-ambient__glow--mint" />
      <div className="tf-ambient__glow tf-ambient__glow--sky" />
      <div className="tf-ambient__glow tf-ambient__glow--pearl" />
      <div className="tf-ambient__sweep" />
      <div className="tf-ambient__grain" />
    </div>
  );
}
