import Image from "next/image";
import { BRANDS } from "@/data/site";

export function BrandsSection() {
  return (
    <section className="lua-brands" aria-label="العلامات التجارية في أسطولنا">
      <div className="lua-container">
        <ul className="lua-brands__list">
          {BRANDS.map((brand) => (
            <li key={brand.name} className="lua-brands__item">
              <Image
                src={brand.logo}
                alt={`شعار ${brand.name}`}
                width={brand.width}
                height={brand.intrinsicHeight}
                style={{ ["--lua-logo-h" as string]: `${brand.height}px` }}
                sizes="160px"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
