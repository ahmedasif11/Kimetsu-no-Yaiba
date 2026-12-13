'use client'

import Link from 'next/link'
import { useTheme } from '@/components/shared/theme-provider'
import { useEffect, useState } from 'react'

const themeImages = {
  flame:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDht619aLjEEEqdHcrrw7H1OJF6gPS5H_2nxRTU_0Xu_QmbmGeZkEZteV_88xk3GyHwX8MEZbMHKMmJusndgX6GG_XX7IRxwFMuV1DOkR_2cBffF-g2asOddN7UbjyiDbjR8757BHTD1nhF0D5Pm0JLEF6f26E9NOzySYm8x6jZotAQEMQZRuiTxKYYELMSE7lxxG_bvdRQqdfHAR_OJvt3dtyOihU7aZdP8QZ7CFxUu8wRq9jjQlZokiyZkeRrPINN9Hi9oe-FQ-i-',

  water:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDdFrmKi_IJdROs714BkUtF0FfjD3vQjIWqhf3sYJL9chNxUqkYdPhVAk0TZX5qGHhiTG804uxYOcB1EvdlhnHlj8PUhmiPBkDJSHBtj7kXcBpCYQ2N5t4g_yWFruo-3Cr-pO3uUtJJrzqATpqjL8lpoVFMPC3j7eUdiy41FJvTCuReSCSNJremvZS_Zc9-KcwLsbZE75vO5huVdRpAQcH6qLYqqLYp_UYa95vqiGKiml03BBIlGXPSg95BOz6ZdcJhqrAOhsTavRch',

  sun:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuANq3xRlOM0c88QwfEuNL7b2pgD5JpMzLWXKRpFwJszLnuUdR-RIZGi7w-Tyl382SHM9CFeeXZdoj89AWhzl7eZ6WLyEcD2D3dsa-3ooQnQLfrpbBYE4vtGCSZj_85UEcgyeRixcIGWLNT_7uQzcuofaOwf75BtQA7mkFFnaahT1JqdUaTf1gNOpYd38iT7_0KIcr18BqgUYz2gY8EzX5C-jvrB-lXBFS7ddAzw99yd-DWSd4FoEPOqg29YUaszsea3dvX6R2Mgf9Gk',
}

export default function HeroSection() {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const bgImage =
    themeImages[theme as keyof typeof themeImages] || themeImages.flame

  const scrollToPaths = () => {
    const element = document.getElementById('path-cards')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section className="relative h-screen w-full overflow-hidden flex flex-col items-center justify-center text-center px-margin-mobile md:px-margin-desktop">
      <div className="absolute inset-0 z-0">
        {mounted && (
          <img
            src={bgImage}
            alt="Cinematic background matching the selected breathing style"
            className="w-full h-full object-cover brightness-[0.4] contrast-125 scale-110 transition-opacity duration-700"
            decoding="async"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-surface-dim via-transparent to-black/40" />
        <div className="scanline" />
      </div>

      <div className="relative z-10 space-y-6">
        <p className="font-label-sm text-label-sm text-secondary tracking-[0.4em] uppercase opacity-80">
          A study dojo for breathing forms
        </p>

        <h1 className="font-display-xl text-display-xl leading-none text-on-surface drop-shadow-[0_0_20px_rgba(255,180,171,0.4)]">
          LEARN THE FORM.<br />THEN PROVE IT.
        </h1>

        <p className="max-w-xl mx-auto font-body-md text-on-surface-variant">
          Kimetsu No Gakusha teaches Demon Slayer forms in three drills — breathing, sword, and focus —
          then asks you to use them against a boss. Rank comes from answers the server records, not from a victory button.
        </p>

        <div className="pt-8 flex flex-col md:flex-row gap-4 justify-center">
          <Link href="/auth/signup">
            <button
              className="shimmer-btn relative overflow-hidden font-display-xl px-12 py-4 text-xl font-black uppercase tracking-widest transition-all duration-300 hover:scale-105 active:scale-95"
              style={{
                backgroundColor: 'var(--primary-color)',
                color: 'var(--on-primary-color)',
                boxShadow: '0 0 25px var(--glow-color)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 0 35px var(--glow-color)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 0 25px var(--glow-color)'
              }}
            >
              ENROLL NOW
            </button>
          </Link>
          <Link
            href="/auth/login"
            className="self-center font-label-sm text-[11px] uppercase tracking-widest text-on-surface-variant hover:text-primary"
          >
            I already have a rank
          </Link>

          <button
            onClick={scrollToPaths}
            className="border-2 font-display-xl px-12 py-4 text-xl font-black uppercase tracking-widest transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(255,184,116,0.3)] active:scale-95"
            style={{
              borderColor: 'var(--accent-color)',
              color: 'var(--accent-color)',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 188, 124, 0.1)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
            }}
          >
            EXPLORE PATHS
          </button>
        </div>
      </div>

      <div className="absolute bottom-12 left-margin-mobile md:left-margin-desktop hidden lg:block z-20">
        <div className="flex items-center gap-4 bg-black/40 backdrop-blur-md p-4 border-l-4 border-primary">
          <div className="w-12 h-12 bg-surface-variant rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-primary">
              history_edu
            </span>
          </div>

          <div className="text-left">
            <div className="font-label-sm text-[10px] text-on-surface-variant">
              SEASON 1
            </div>
            <div className="font-display-xl text-lg text-primary">
              OPEN ENROLLMENT
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}