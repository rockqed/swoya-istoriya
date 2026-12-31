"use client";

import { useEffect, useState } from "react";

interface FooterYearProps {
  /** Год, с которым страница была собрана (сервер/статическая сборка). */
  initial: number;
}

/**
 * Год в копирайте. В статической сборке он «замирает» на годе сборки,
 * поэтому после загрузки в браузере подставляем текущий год посетителя.
 * Первая отрисовка совпадает с серверной — без расхождения гидратации.
 */
export function FooterYear({ initial }: FooterYearProps) {
  const [year, setYear] = useState(initial);

  useEffect(() => {
    const current = new Date().getFullYear();
    if (current !== initial) setYear(current);
  }, [initial]);

  return <>{year}</>;
}
