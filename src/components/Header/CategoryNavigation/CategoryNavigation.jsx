"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./CategoryNavigation.module.css";

function getBranchRowCount(branch) {
  const nestedRowCount =
    branch.children?.length > 0
      ? branch.children.reduce(
          (count, nested) => count + 1 + (nested.children?.length ?? 0),
          0,
        )
      : (branch.productTypes?.length ?? 0);

  return 1 + nestedRowCount;
}

export default function CategoryNavigation({ categories = [] }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const timeoutRef = useRef(null);

  const activeCategory = categories.find(
    (category) => category.id === activeCategoryId,
  );
  const columnCount = 5;
  const columns = Array.from({ length: columnCount }, () => []);
  const columnRowCounts = Array(columnCount).fill(0);
  const weightedChildren = (activeCategory?.children ?? [])
    .map((child, index) => ({
      child,
      index,
      rowCount: getBranchRowCount(child),
    }))
    .sort(
      (first, second) =>
        second.rowCount - first.rowCount || first.index - second.index,
    );

  weightedChildren.forEach(({ child, rowCount }) => {
    const columnIndex = columnRowCounts.indexOf(Math.min(...columnRowCounts));
    columns[columnIndex].push(child);
    columnRowCounts[columnIndex] += rowCount;
  });

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setActiveCategoryId(null);
  }, []);

  const openCategory = (categoryId) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveCategoryId(categoryId);
    setIsOpen(true);
  };

  const scheduleClose = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(closeMenu, 200);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") closeMenu();
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, closeMenu]);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  return (
    <nav
      className={styles.navigation}
      aria-label="Product categories"
      onMouseLeave={scheduleClose}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
      }}
    >
      <div className={styles.buttons}>
        {categories.map((category) => {
          const isCurrentCategory =
            pathname === `/catalog/${category.slug}` ||
            pathname.startsWith(`/catalog/${category.slug}/`);
          const isExpanded = isOpen && activeCategoryId === category.id;

          return (
            <button
              key={category.id}
              type="button"
              className={`${styles.button} ${
                isExpanded || isCurrentCategory ? styles.buttonActive : ""
              }`}
              aria-haspopup="true"
              aria-expanded={isExpanded}
              aria-controls="header-category-menu"
              onMouseEnter={() => openCategory(category.id)}
              onFocus={() => openCategory(category.id)}
              onClick={() => openCategory(category.id)}
            >
              {category.name}
            </button>
          );
        })}
      </div>

      <div
        id="header-category-menu"
        className={`${styles.menu} ${isOpen ? styles.menuOpen : ""}`}
        aria-hidden={!isOpen}
      >
        {activeCategory &&
          columns.map((column, columnIndex) => (
            <div
              key={`${activeCategory.id}-column-${columnIndex}`}
              className={styles.column}
            >
              {columnIndex === 0 && (
                <Link
                  className={styles.allProducts}
                  href={`/catalog/${activeCategory.slug}`}
                  onClick={closeMenu}
                >
                  All products: {activeCategory.name}
                </Link>
              )}
              {column.map((child) => (
                <section key={child.id} className={styles.branch}>
                  <Link
                    href={`/catalog/${activeCategory.slug}/${child.slug}`}
                    onClick={closeMenu}
                  >
                    {child.name}
                  </Link>
                  {child.children?.length > 0 && (
                    <ul>
                      {child.children.map((nested) => (
                        <li key={nested.id}>
                          <Link
                            href={`/catalog/${activeCategory.slug}/${child.slug}/${nested.slug}`}
                            onClick={closeMenu}
                          >
                            {nested.name}
                            {nested._count?.products !== undefined &&
                              ` (${nested._count.products})`}
                          </Link>
                          {nested.children?.length > 0 && (
                            <ul className={styles.deepCategories}>
                              {nested.children.map((deepCategory) => (
                                <li key={deepCategory.id}>
                                  <Link
                                    href={`/catalog/${activeCategory.slug}/${child.slug}/${nested.slug}/${deepCategory.slug}`}
                                    onClick={closeMenu}
                                  >
                                    {deepCategory.name}
                                    {deepCategory._count?.products !==
                                      undefined &&
                                      ` (${deepCategory._count.products})`}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  {child.children?.length === 0 &&
                    child.productTypes?.length > 0 && (
                      <ul>
                        {child.productTypes.map((productType) => (
                          <li key={productType.name}>
                            <Link
                              href={`/catalog/${activeCategory.slug}/${child.slug}?productType=${encodeURIComponent(productType.name)}`}
                              onClick={closeMenu}
                            >
                              {productType.name} ({productType.count})
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                </section>
              ))}
            </div>
          ))}
      </div>
    </nav>
  );
}
