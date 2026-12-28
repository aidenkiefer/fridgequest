import { ChefAvatar } from "@/components/profile/chef-avatar";
import { cheerChef } from "@/lib/cooking/celebration";
import type { Chef } from "@/lib/profile/chef";
import styles from "./celebration.module.css";

export function CheeringChef({ chef }: { chef: Chef }) {
  return (
    <div className={styles.chef}>
      <div className={styles.hop}>
        <ChefAvatar chef={cheerChef(chef)} className={styles.avatar} />
        <span className={`${styles.spark} ${styles.sparkA}`} />
        <span className={`${styles.spark} ${styles.sparkB}`} />
      </div>
    </div>
  );
}
