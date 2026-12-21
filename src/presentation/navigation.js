/**
 * State & kontrol navigasi untuk 8 bagian presentasi.
 */
export function createNavigator(sections, { onChange } = {}) {
  let currentIndex = 0;
  const total = sections.length;

  const notify = (meta = {}) => {
    if (onChange) {
      onChange(currentIndex, sections[currentIndex], {
        total,
        isFirst: currentIndex === 0,
        isLast: currentIndex === total - 1,
        ...meta
      });
    }
  };

  const goToIndex = (index, meta = {}) => {
    const clamped = Math.max(0, Math.min(total - 1, index));
    if (clamped === currentIndex && !meta.force) return false;
    const prevIndex = currentIndex;
    currentIndex = clamped;
    notify({ ...meta, direction: clamped >= prevIndex ? 1 : -1, prevIndex });
    return true;
  };

  const next = () => {
    if (currentIndex >= total - 1) return false;
    return goToIndex(currentIndex + 1);
  };

  const prev = () => {
    if (currentIndex <= 0) return false;
    return goToIndex(currentIndex - 1);
  };

  return {
    getIndex: () => currentIndex,
    getSection: () => sections[currentIndex],
    getTotal: () => total,
    goToIndex,
    next,
    prev,
    start: () => notify({ immediate: true, force: true })
  };
}
