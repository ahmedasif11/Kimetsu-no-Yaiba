'use client'
import { useRouter } from 'next/navigation'
import { useTheme } from '@/components/shared/theme-provider'

export default function PathCards() {
  const { setTheme } = useTheme()
  const router = useRouter()

  const handleForgePath = (style: 'flame' | 'water' | 'sun') => {
    setTheme(style)
    router.push(`/auth/signup?style=${style}`)
  }

  return (
    <section id="path-cards" className="py-24 px-margin-mobile md:px-margin-desktop bg-surface-dim relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-4">
          <div className="text-left">
            <h2 className="font-headline-lg text-headline-lg text-primary uppercase">SELECT YOUR PATH</h2>
            <div className="w-24 h-1 bg-primary mt-2" />
          </div>

          <p className="font-body-md text-on-surface-variant max-w-md">
            Each breathing style demands a different soul. Choose the element that resonates with your spirit.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Flame Card */}
          <div
            className="group relative aspect-[3/4] overflow-hidden rounded-lg border-2 bg-[#1c1b1c] transition-all hover:scale-[1.02]"
            style={{
              borderColor: '#ff544a',
              boxShadow: '0 0 30px rgba(254,148,0,0.2)',
            }}
          >
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDIkiEHPlH10OWm5eaoSGZgrDRuaMOYxIpPfnRhfPLBc4ZUgCAAycEWIf3RZMO_ReXFVD4b0zesgDGRhWdP-kMVPPXJ5xiY8Ddgzp_Px9nqkNoPqJ-Ovl0ZHMQVBOty5fp3u6-lTBqX5LlAuzYAVtB6MqAbC-089U8oHbypN7453FUSBgjMyj68zAnz4R9Y_PrgQ4QsAWF0q3T7cg2YFgD0nrH4y0DjkMbDQSWBsLRFNUJ32Z3zhqkPGLCJf9on7joL4LwoEgCYf4jz"
              alt="Flame Path"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60"
              loading="lazy"
              decoding="async"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0f] via-transparent to-transparent" />

            <div
              className="absolute top-4 right-4 px-3 py-1 font-label-sm text-[10px] rounded-full flex items-center gap-1"
              style={{
                backgroundColor: '#ff544a',
                color: '#690005',
              }}
            >
              <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
              LEGENDARY
            </div>

            <div className="absolute bottom-8 left-8 right-8">
              <div
                className="font-label-sm mb-2"
                style={{
                  color: '#ff544a',
                }}
              >
                STYLE 01
              </div>

              <h3 className="font-display-xl text-3xl mb-4 text-on-surface group-hover:text-[#ff544a] transition-colors">
                FLAME BREATHING
              </h3>

              <p className="font-body-md text-sm text-on-surface-variant mb-6">
                Burn with the intensity of the sun. High damage, explosive finishers.
              </p>

              <button
                onClick={() => handleForgePath('flame')}
                className="w-full py-3 font-label-sm font-bold uppercase tracking-widest active:scale-95 transition-transform rounded-md"
                style={{
                  backgroundColor: '#ff544a',
                  color: '#690005',
                  boxShadow: '0 0 20px rgba(255,84,74,0.35)',
                }}
              >
                ENROLL IN THIS STYLE
              </button>
            </div>
          </div>

          {/* Water Card */}
          <div
            className="group relative aspect-[3/4] overflow-hidden rounded-lg border bg-[#1c1b1c] transition-all hover:scale-[1.02]"
            style={{
              borderColor: '#4cd6ff',
              boxShadow: '0 0 20px rgba(76,214,255,0.15)',
            }}
          >
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDdFrmKi_IJdROs714BkUtF0FfjD3vQjIWqhf3sYJL9chNxUqkYdPhVAk0TZX5qGHhiTG804uxYOcB1EvdlhnHlj8PUhmiPBkDJSHBtj7kXcBpCYQ2N5t4g_yWFruo-3Cr-pO3uUtJJrzqATpqjL8lpoVFMPC3j7eUdiy41FJvTCuReSCSNJremvZS_Zc9-KcwLsbZE75vO5huVdRpAQcH6qLYqqLYp_UYa95vqiGKiml03BBIlGXPSg95BOz6ZdcJhqrAOhsTavRch"
              alt="Water Path"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60"
              loading="lazy"
              decoding="async"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0f] via-transparent to-transparent" />

            <div
              className="absolute top-4 right-4 px-3 py-1 font-label-sm text-[10px] rounded-full flex items-center gap-1"
              style={{
                backgroundColor: '#4cd6ff',
                color: '#003543',
              }}
            >
              <span className="material-symbols-outlined text-[14px]">water_drop</span>
              ESSENTIAL
            </div>

            <div className="absolute bottom-8 left-8 right-8">
              <div
                className="font-label-sm mb-2"
                style={{
                  color: '#4cd6ff',
                }}
              >
                STYLE 02
              </div>

              <h3 className="font-display-xl text-3xl mb-4 text-on-surface group-hover:text-[#4cd6ff] transition-colors">
                WATER BREATHING
              </h3>

              <p className="font-body-md text-sm text-on-surface-variant mb-6">
                Flow like a river, strike like the tide. Balanced defense and counter-attacks.
              </p>

              <button
                onClick={() => handleForgePath('water')}
                className="w-full py-3 font-label-sm font-bold uppercase tracking-widest active:scale-95 transition-transform rounded-md"
                style={{
                  backgroundColor: '#4cd6ff',
                  color: '#003543',
                  boxShadow: '0 0 20px rgba(76,214,255,0.35)',
                }}
              >
                ENROLL IN THIS STYLE
              </button>
            </div>
          </div>

          {/* Mist Card */}
          <div
            className="group relative aspect-[3/4] overflow-hidden rounded-lg border bg-[#1c1b1c] transition-all hover:scale-[1.02]"
            style={{
              borderColor: '#ffbc7c',
              boxShadow: '0 0 20px rgba(174,135,131,0.15)',
            }}
          >
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuANq3xRlOM0c88QwfEuNL7b2pgD5JpMzLWXKRpFwJszLnuUdR-RIZGi7w-Tyl382SHM9CFeeXZdoj89AWhzl7eZ6WLyEcD2D3dsa-3ooQnQLfrpbBYE4vtGCSZj_85UEcgyeRixcIGWLNT_7uQzcuofaOwf75BtQA7mkFFnaahT1JqdUaTf1gNOpYd38iT7_0KIcr18BqgUYz2gY8EzX5C-jvrB-lXBFS7ddAzw99yd-DWSd4FoEPOqg29YUaszsea3dvX6R2Mgf9Gk"
              alt="Mist Path"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60"
              loading="lazy"
              decoding="async"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0f] via-transparent to-transparent" />

            <div
              className="absolute top-4 right-4 px-3 py-1 font-label-sm text-[10px] rounded-full flex items-center gap-1"
              style={{
                backgroundColor: '#ffbc7c',
                color: '#4b2800',
              }}
            >
              <span className="material-symbols-outlined text-[14px]">air</span>
              ADVANCED
            </div>

            <div className="absolute bottom-8 left-8 right-8">
              <div
                className="font-label-sm mb-2"
                style={{
                  color: '#ffbc7c',
                }}
              >
                STYLE 03
              </div>

              <h3 className="font-display-xl text-3xl mb-4 text-on-surface group-hover:text-[#ffbc7c] transition-colors">
                MIST BREATHING
              </h3>

              <p className="font-body-md text-sm text-on-surface-variant mb-6">
                Obscure your presence, strike from the void. High evasion and critical strikes.
              </p>

              <button
                onClick={() => handleForgePath('sun')}
                className="w-full py-3 font-label-sm font-bold uppercase tracking-widest active:scale-95 transition-transform rounded-md"
                style={{
                  backgroundColor: '#ffbc7c',
                  color: '#4b2800',
                  boxShadow: '0 0 20px rgba(255,188,124,0.35)',
                }}
              >
                ENROLL IN THIS STYLE
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}