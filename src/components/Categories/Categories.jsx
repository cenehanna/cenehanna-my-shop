import { MoveRight } from "lucide-react";
import Link from "next/link";
import styles from "./Categories.module.css";

const PLACEHOLDER_CATEGORIES = Array.from({ length: 16 }, (_, index) => index);

export default function Categories() {
  return (
    <section className={`content ${styles.quickCategories}`}>
      <div className={styles.headings}>
        <h2 className="main-headings">Categories</h2>
        <Link href="/catalog" className={styles.viewAllLink}>
          <span>View all products</span>
          <MoveRight size={20} className={styles.arrowIcon} />
        </Link>
      </div>

      <div className={styles.categoryGrid}>
        {PLACEHOLDER_CATEGORIES.map((placeholder) => (
          <div key={placeholder} className={styles.categoryPlaceholder}>
            <div className={styles.placeholderCircle} aria-hidden="true" />
            <span>Назва товару</span>
          </div>
        ))}
      </div>
    </section>
  );
}
