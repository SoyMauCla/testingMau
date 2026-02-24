import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        
        // Presentation system colors
        'slide': {
          'background': 'hsl(var(--slide-background))',
          'overlay': 'hsl(var(--slide-overlay) / var(--slide-overlay-opacity))',
        },
        'welcome': {
          'from': 'hsl(var(--welcome-gradient-from))',
          'to': 'hsl(var(--welcome-gradient-to))',
        },
        'interactive': {
          'button': {
            'bg': 'hsl(var(--interactive-button-bg) / var(--interactive-button-bg-opacity))',
            'border': 'hsl(var(--interactive-button-border) / var(--interactive-button-border-opacity))',
            'text': 'hsl(var(--interactive-button-text))',
            'hover-bg': 'hsl(var(--interactive-button-hover-bg))',
            'hover-text': 'hsl(var(--interactive-button-hover-text))',
            'answered': 'hsl(var(--interactive-button-answered))',
          }
        },
        'action': {
          'bar-bg': 'hsl(var(--action-bar-bg) / var(--action-bar-bg-opacity))',
          'bar-border': 'hsl(var(--action-bar-border) / var(--action-bar-border-opacity))',
          'button-bg': 'hsl(var(--action-button-bg) / var(--action-button-bg-opacity))',
          'button-hover': 'hsl(var(--action-button-hover-bg) / var(--action-button-hover-bg-opacity))',
        },
        'modal': {
          'overlay': 'hsl(var(--modal-overlay-bg) / var(--modal-overlay-bg-opacity))',
          'container': 'hsl(var(--modal-container-bg))',
          'close': 'hsl(var(--modal-close-bg) / var(--modal-close-bg-opacity))',
        },
        'indicator': {
          'bg': 'hsl(var(--indicator-bg) / var(--indicator-bg-opacity))',
          'text': 'hsl(var(--indicator-text))',
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(circle, var(--tw-gradient-stops))',
      },
      backdropBlur: {
        '15': '15px',
      },
      transitionTimingFunction: {
        'presentation': 'cubic-bezier(0.25, 0.8, 0.25, 1)',
      },
      transitionDuration: {
        '400': '400ms',
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "fade-in": {
          from: {
            opacity: "0",
          },
          to: {
            opacity: "1",
          },
        },
        "scale-in": {
          from: {
            opacity: "0",
            transform: "scale(0.95)",
          },
          to: {
            opacity: "1",
            transform: "scale(1)",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "scale-in": "scale-in 0.3s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
