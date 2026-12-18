/**
 * 全站背景：柔和的云母晕染 + 细颗粒纸感。
 * 固定铺满视口，位于所有内容之下；动画只使用 transform，移动端也保持轻量。
 */
export function AmbientBackdrop() {
  return (
    <div aria-hidden className="tf-ambient">
      <div className="tf-ambient__mesh" />
      <div className="tf-ambient__orb tf-ambient__orb--a" />
      <div className="tf-ambient__orb tf-ambient__orb--b" />
      <div className="tf-ambient__orb tf-ambient__orb--c" />
      <div className="tf-ambient__grain" />
    </div>
  );
}
