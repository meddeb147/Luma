'use client';
import Image from 'next/image';
import { useState } from 'react';

export default function Gallery({ images, lang }) {
  const [i, setI] = useState(0);
  return (
    <div className="gal">
      <div className="gal-main"><Image src={images[i].src} alt={images[i].alt[lang]} width={1000} height={1000} sizes="(min-width:960px) 50vw, 100vw" priority /></div>
      <div className="thumbs" role="list">
        {images.map((im, k) => (
          <button key={im.src} role="listitem" aria-current={k === i} aria-label={im.alt[lang]} onClick={() => setI(k)}>
            <Image src={im.src} alt="" width={152} height={152} />
          </button>
        ))}
      </div>
    </div>
  );
}
