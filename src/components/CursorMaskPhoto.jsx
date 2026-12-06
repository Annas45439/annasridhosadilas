import React from 'react';
import ProfileCard from './ProfileCard';
import ReflectiveCard from './ReflectiveCard';

export default function CursorMaskPhoto() {
  return (
    <div className="relative flex w-full justify-center items-center py-2">
      <ReflectiveCard
        name="Alexander Doe"
        role="Senior Developer"
        videoSrc="/videos/reflection.mp4"
        webcam={false}
        tint="#ffffff"
        metalness={1}
        roughness={0.3}
        blurStrength={6}
        shine={1}
        glare={0.5}
        width={380}
        height={470}
        tiltStrength={7}
        className="reflective-card--photo"
      >
        <ProfileCard
          avatarUrl="/images/about/layer-utama.png"
          revealUrl="/images/about/layer-batman.png"
          alt="Foto profil Annas Ridho Sadila"
          tiltStrength={8}
          radius={16}
          enableTilt={false}
          theme="dark"
        />
      </ReflectiveCard>
    </div>
  );
}
