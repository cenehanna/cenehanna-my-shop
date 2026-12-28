"use client";

import { Heart, Menu, Search, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useCartUI } from "@/lib/CartUIContext";
import CategoryNavigation from "./CategoryNavigation/CategoryNavigation";
import styles from "./Header.module.css";
import MobileBottomMenu from "./MobileBottomMenu/MobileBottomMenu";
import MobileDrawerMenu from "./MobileDrawerMenu/MobileDrawerMenu";
import SearchBar from "./SearchBar/SearchBar";

const CART_ITEMS_KEY = "cart-items";

export default function Header({ CATEGORIES }) {
  const pathname = usePathname();
  const { openCart } = useCartUI();

  // Стани меню
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);

  // Кошик — лише лічильник
  const [cartCount, setCartCount] = useState(0);

  // --- Лічильник товарів у кошику ---
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const items = JSON.parse(localStorage.getItem(CART_ITEMS_KEY) || "[]");
        setCartCount(items.length);
      } catch (error) {
        console.error("Помилка зчитування кошика в хедері:", error);
        setCartCount(0);
      }
    };

    updateCartCount();
    window.addEventListener("cart-updated", updateCartCount);
    window.addEventListener("storage", updateCartCount);

    return () => {
      window.removeEventListener("cart-updated", updateCartCount);
      window.removeEventListener("storage", updateCartCount);
    };
  }, []);

  // --- Скидання скролу при переході на головну ---
  useEffect(() => {
    setIsHeaderVisible(true);
    if (pathname !== "/") return;

    const resetScroll = window.requestAnimationFrame(() => {
      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      }
    });

    return () => window.cancelAnimationFrame(resetScroll);
  }, [pathname]);

  // --- Показ хедера залежно від напрямку прокрутки ---
  useEffect(() => {
    if (isOpen || isSearchOpen) {
      setIsHeaderVisible(true);
      return;
    }

    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY;

      if (currentScrollY <= 0) {
        setIsHeaderVisible(true);
        lastScrollY = currentScrollY;
        return;
      }

      if (Math.abs(scrollDelta) < 8) return;

      setIsHeaderVisible(scrollDelta < 0 || currentScrollY < 80);
      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isOpen, isSearchOpen]);

  // --- Закриття мобільного меню ---
  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setExpandedCategory(null);
  }, []);

  // --- Мобільне меню: розгортання категорій ---
  const toggleCategory = (id) => {
    setExpandedCategory((prev) => (prev === id ? null : id));
  };

  // --- Відкриття кошика в режимі drawer ---
  const handleOpenCart = () => {
    openCart("drawer");
  };

  return (
    <>
      <MobileDrawerMenu
        isOpen={isOpen}
        closeMenu={closeMenu}
        expandedCategory={expandedCategory}
        toggleCategory={toggleCategory}
        CATEGORIES={CATEGORIES}
        cartCount={cartCount}
        onOpenSearch={() => {
          closeMenu();
          setIsSearchOpen(true);
        }}
      />

      <header
        className={`${styles.header} ${
          isHeaderVisible ? "" : styles.headerHidden
        }`}
      >
        <nav className={styles.navContainer} aria-label="Main navigation">
          {/* Ліва секція */}
          <div className={styles.leftSection}>
            <button
              type="button"
              className={`${styles.menuBtn} ${styles.navigationButton}`}
              onClick={() => setIsOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={24} className={styles.mobileMenuIcon} />
            </button>

            <Link href="/#faq" className={styles.navLink}>
              FAQ &amp; Shipping
            </Link>
          </div>

          {/* Логотип по центру */}
          <Link href="/" className={styles.logo}>
            @cenehanna
          </Link>

          {/* Іконки дій */}
          <div className={styles.navigationIcons}>
            <button
              className={styles.navigationButton}
              type="button"
              aria-label="Search"
              onClick={() => setIsSearchOpen((prev) => !prev)}
            >
              <Search size={20} />
            </button>

            <Link
              href="/favorites"
              className={`${styles.likeIcon} ${styles.navigationButton}`}
              aria-label="Favorites"
            >
              <Heart size={20} />
            </Link>

            <button
              className={`${styles.cartIcon} ${styles.navigationButton}`}
              type="button"
              aria-label="Cart"
              onClick={handleOpenCart}
            >
              <ShoppingCart size={20} />{" "}
              <span className={styles.cartCount}>{cartCount}</span>
            </button>

            <Link
              href="/profile"
              className={`${styles.userIcon} ${styles.navigationButton}`}
              aria-label="Profile"
            >
              <User size={20} />
            </Link>
          </div>

          <MobileBottomMenu />
        </nav>

        <CategoryNavigation categories={CATEGORIES} />
        <SearchBar
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />
      </header>
    </>
  );
}
