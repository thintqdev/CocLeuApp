import styles from "./page.module.css";
import Button from "@/components/common/Button";

export default function Home() {
  return (
    <div className={styles.container}>
      <div className="grid-gradient" style={{ position: 'absolute', inset: 0, zIndex: -1 }}></div>
      
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.badge}>Welcome to the Future</span>
          <h1 className={styles.title}>
            Build Your Dreams with <span className={styles.highlight}>CocLeuApp</span>
          </h1>
          <p className={styles.description}>
            The ultimate starter template for Next.js applications. 
            Designed for performance, built for scale, and polished for perfection.
          </p>
          <div className={styles.heroActions}>
            <Button size="lg" variant="primary">Explore Features</Button>
            <Button size="lg" variant="outline">Learn More</Button>
          </div>
        </div>
        
        <div className={styles.heroVisual}>
          <div className={styles.glassCard}>
            <div className={styles.cardHeader}>
              <div className={styles.dots}>
                <span></span><span></span><span></span>
              </div>
            </div>
            <div className={styles.cardContent}>
              <div className={styles.skeletonLine} style={{ width: '80%' }}></div>
              <div className={styles.skeletonLine} style={{ width: '60%' }}></div>
              <div className={styles.skeletonLine} style={{ width: '90%' }}></div>
              <div className={styles.skeletonGrid}>
                <div className={styles.skeletonBox}></div>
                <div className={styles.skeletonBox}></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.features}>
        <div className={styles.sectionHeader}>
          <h2>Engineered for Excellence</h2>
          <p>Everything you need to launch your next big idea.</p>
        </div>
        
        <div className={styles.featureGrid}>
          <div className={`${styles.featureCard} glass`}>
            <h3>Modern Stack</h3>
            <p>Next.js 15, TypeScript, and optimized CSS Modules.</p>
          </div>
          <div className={`${styles.featureCard} glass`}>
            <h3>Type Safe</h3>
            <p>Full TypeScript support across components and hooks.</p>
          </div>
          <div className={`${styles.featureCard} glass`}>
            <h3>Fast Performance</h3>
            <p>Optimized for Core Web Vitals and SEO out of the box.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
