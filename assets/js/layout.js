/*
 * The parts of NeighbrHub that every page shares: the header (with the phone
 * bottom bar), the footer, the floating help-chat and feedback buttons, the
 * cookie banner, the header menus, the help chat, the feedback dialog and the
 * toast messages. Change them here and every page changes.
 *
 * {R} in a template stands for the path back to the site's top folder, so the
 * same links work from every page (and when the site is opened from a folder).
 *
 * Pages use <site-header active="home|jobs|none"> and <site-footer>; those tags
 * are swapped for the templates below as the page loads (see the end of this
 * file). What the buttons do is in site.js.
 */
window.NH = window.NH || {};
NH.root = document.documentElement.getAttribute("data-root") || "";
NH.fill = function (html) {
  return html.replace(/\{R\}/g, NH.root);
};
NH.tpl = {};

NH.tpl.header = `
<a
  class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md"
  href="#main-content"
  >Skip to main content</a
>
<header
  class="mobile-header-light fixed top-0 left-0 right-0 bg-gradient-to-r from-[#faf5ff] via-purple-50 to-[#faf5ff] dark:bg-none dark:bg-[hsl(280_15%_12%)] md:bg-none md:bg-[hsl(35_45%_96%)] dark:md:bg-[hsl(280_15%_12%)] border-b border-border z-50 md:sticky"
  role="banner"
>
  <div class="w-full px-4 sm:px-6 lg:px-10 xl:px-12">
    <div class="flex items-center justify-between h-16">
      <a aria-label="NeighbrHub Home" class="flex items-center gap-3" href="{R}index.html"
        ><img
          alt="NeighbrHub Logo"
          class="h-10 w-auto"
          decoding="async"
          fetchpriority="high"
          height="40"
          src="{R}assets/img/logo.png"
          width="40"
        />
        <div class="flex items-center gap-2">
          <span class="text-xl font-bold text-foreground">NeighbrHub™</span>
          <div
            class="inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80 text-xs"
          >
            Beta
          </div>
        </div></a
      ><button
        aria-label="Switch to dark mode"
        class="md:hidden ml-auto mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background/70 text-foreground hover:bg-accent transition-colors"
        data-theme-toggle=""
        type="button"
      >
        <svg
          class="lucide lucide-moon h-4 w-4"
          fill="none"
          height="24"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          viewbox="0 0 24 24"
          width="24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
        </svg>
      </button>
      <div class="hidden md:flex items-center gap-2 ml-auto">
        <button
          aria-label="Switch to dark mode"
          class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/70 text-foreground hover:bg-accent transition-colors"
          data-theme-toggle=""
          type="button"
        >
          <svg
            class="lucide lucide-moon h-4 w-4"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
          </svg>
        </button>
        <div class="inline-flex">
          <button
            aria-expanded="false"
            aria-haspopup="menu"
            class="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] hover:bg-accent hover:text-accent-foreground rounded-md px-3 gap-2 h-9"
            data-menu="knowmore"
            data-state="closed"
            type="button"
          >
            <svg
              class="lucide lucide-circle-help w-4 h-4"
              fill="none"
              height="24"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              viewbox="0 0 24 24"
              width="24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
              <path d="M12 17h.01"></path></svg
            ><span>Know More</span
            ><svg
              class="lucide lucide-chevron-down w-4 h-4 opacity-70"
              fill="none"
              height="24"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              viewbox="0 0 24 24"
              width="24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="m6 9 6 6 6-6"></path>
            </svg>
          </button>
        </div>
        <a href="{R}auth/index.html?tab=signup"
          ><button
            class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] bg-primary text-primary-foreground hover:bg-primary/90 rounded-md px-3 h-9 font-semibold"
          >
            Sign Up
          </button></a
        ><a href="{R}auth/index.html"
          ><button
            class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md px-3 h-9"
          >
            Sign In
          </button></a
        >
      </div>
    </div>
  </div>
  <div
    aria-label="Main navigation"
    class="hidden md:flex items-center justify-between border-t border-border/60 w-full px-4 sm:px-6 lg:px-10 xl:px-12 bg-[hsl(35_45%_94%)] dark:bg-[hsl(280_15%_10%)]"
    role="navigation"
  >
    <nav class="flex items-center gap-1 py-1.5">
      <a class="nav-mega-tab" data-nav="home" href="{R}index.html"><span>Home</span></a>
      <div class="inline-flex">
        <button
          aria-expanded="false"
          aria-haspopup="menu"
          aria-label="Jobs &amp; Volunteering"
          class="nav-mega-tab"
          data-menu="jobs"
          data-nav="jobs"
          data-state="closed"
          data-tour="jobs"
          type="button"
        >
          <span>Jobs &amp; Volunteering</span
          ><svg
            class="lucide lucide-chevron-down nav-mega-tab__chev"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="m6 9 6 6 6-6"></path>
          </svg>
        </button>
      </div>
      <a
        aria-label="Open Interno, internships for students"
        class="group order-last ml-2 hidden md:inline-flex items-center gap-1.5 rounded-full border border-[color:var(--in-blue-deep)] bg-[var(--in-blue)] px-3 py-1.5 text-[12.5px] font-bold text-[color:var(--in-surface)] shadow-[2px_2px_0_0_var(--in-blue-deep)] transition-colors duration-200 hover:bg-[var(--in-blue-deep)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--in-focus)] focus-visible:ring-offset-2 motion-reduce:transition-none"
        href="{R}interno/coming-soon/index.html"
        style="
          --in-page: #fbf8f2;
          --in-page-alt: #f4efe5;
          --in-panel: #ddf1f6;
          --in-surface: #ffffff;
          --in-blue: #1b7f9c;
          --in-blue-deep: #166a82;
          --in-blue-tint-text: #0f4a5c;
          --in-peach: #ff7a59;
          --in-peach-soft: #ffe4dc;
          --in-peach-text: #993c1d;
          --in-teal: #1b7f9c;
          --in-teal-deep: #166a82;
          --in-coral: #ff7a59;
          --in-coral-soft: #ffe4dc;
          --in-coral-text: #993c1d;
          --in-ink: #23303d;
          --in-muted: #5f6b78;
          --in-line: #d9e3e8;
          --in-good: #1f4a38;
          --in-good-bg: #e3f0e9;
          --in-warn: #633806;
          --in-warn-bg: #fdf0c8;
          --in-bad: #791f1f;
          --in-bad-bg: #fcebeb;
          --in-focus: #3fa1bd;
          --in-endorsement: #fbbd01;
          --in-radius: 16px;
          --in-radius-sm: 10px;
          --in-shadow: 0 1px 2px rgba(35, 48, 61, 0.06), 0 4px 16px rgba(35, 48, 61, 0.06);
          --in-shadow-pop: 0 8px 32px rgba(35, 48, 61, 0.12);
        "
        ><svg
          class="lucide lucide-graduation-cap h-4 w-4"
          fill="none"
          height="24"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          viewbox="0 0 24 24"
          width="24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"
          ></path>
          <path d="M22 10v6"></path>
          <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"></path></svg
        ><span>Interno</span
        ><span
          class="rounded-full bg-[var(--in-peach)] px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-[color:var(--in-ink)]"
          >New</span
        ></a
      >
    </nav>
    <div class="flex items-center gap-2">
      <a href="{R}search/index.html"
        ><button
          class="inline-flex items-center justify-center whitespace-nowrap text-sm ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] border bg-background hover:text-accent-foreground rounded-md px-3 gap-2 h-10 font-semibold border-primary/30 hover:bg-primary/5"
          data-tour="search-jobs"
        >
          <svg
            class="lucide lucide-search w-4 h-4"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path></svg
          ><span>Search Jobs</span>
        </button></a
      ><a href="{R}auth/index.html?redirect=%2Fpost-job"
        ><button
          class="inline-flex items-center justify-center whitespace-nowrap text-sm ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] bg-primary text-primary-foreground hover:bg-primary/90 rounded-md px-3 gap-2 h-10 font-semibold shadow-sm"
          data-tour="post-job"
        >
          <svg
            class="lucide lucide-plus w-4 h-4"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M5 12h14"></path>
            <path d="M12 5v14"></path></svg
          ><span>Post a Job</span>
        </button></a
      >
    </div>
  </div>
</header>
<div aria-hidden="true" class="h-16 md:hidden"></div>
<div class="fixed bottom-0 left-0 right-0 md:hidden z-50 pb-[env(safe-area-inset-bottom)] pointer-events-none">
  <div class="flex items-end justify-center gap-3 px-3 pb-4">
    <nav
      aria-label="Mobile navigation"
      class="pointer-events-auto flex-1 flex items-center justify-evenly gap-2 bg-card border-t-2 border-t-primary border border-border rounded-2xl px-3 py-2 shadow-[0_-4px_24px_rgba(0,0,0,0.12),0_12px_40px_rgba(0,0,0,0.25)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.4),0_12px_40px_rgba(0,0,0,0.6)]"
    >
      <a aria-label="Home" href="{R}index.html"
        ><button
          aria-hidden="true"
          class="flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 text-muted-foreground hover:text-foreground hover:bg-muted/50"
          data-nav="home"
          tabindex="-1"
        >
          <svg
            class="lucide lucide-house w-5 h-5"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path>
            <path
              d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
            ></path>
          </svg></button></a
      ><button
        aria-expanded="false"
        aria-haspopup="menu"
        aria-label="Jobs &amp; Volunteering"
        class="flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 text-muted-foreground hover:text-foreground hover:bg-muted/50"
        data-menu="jobs-mobile"
        data-nav="jobs"
        data-state="closed"
        type="button"
      >
        <svg
          class="lucide lucide-search w-5 h-5"
          fill="none"
          height="24"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          viewbox="0 0 24 24"
          width="24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.3-4.3"></path>
        </svg></button
      ><a aria-label="Post a Job" href="{R}auth/index.html?redirect=%2Fpost-job"
        ><button
          aria-hidden="true"
          class="flex items-center justify-center w-12 h-12 rounded-xl bg-primary text-primary-foreground shadow-md hover:opacity-90 transition-all duration-200"
          tabindex="-1"
        >
          <svg
            class="lucide lucide-plus w-6 h-6"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M5 12h14"></path>
            <path d="M12 5v14"></path>
          </svg></button></a
      ><a aria-label="Sign in" href="{R}auth/index.html"
        ><button
          aria-hidden="true"
          class="flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 text-muted-foreground hover:text-foreground hover:bg-muted/50"
          tabindex="-1"
        >
          <svg
            class="lucide lucide-user w-5 h-5"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg></button
      ></a>
    </nav>
  </div>
</div>
`;

NH.tpl.footer = `
<footer class="bg-card border-t mt-auto pb-24 md:pb-0">
  <div class="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 md:py-12">
    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
      <div class="col-span-2 space-y-4">
        <div class="flex items-center gap-2">
          <img
            alt="NeighbrHub - Local Community Marketplace"
            class="h-10 w-auto"
            decoding="async"
            height="40"
            loading="lazy"
            src="{R}assets/img/logo.png"
            width="40"
          /><span class="font-bold text-xl text-foreground">NeighbrHub™</span>
        </div>
        <p class="text-xs font-medium text-primary italic">Where young entrepreneurs launch.</p>
        <p class="text-sm text-muted-foreground max-w-sm">
          Your trusted platform for connecting with neighbors, finding local services, and building stronger
          communities.
        </p>
        <form class="space-y-2">
          <h4 class="font-semibold text-sm text-foreground">Stay Updated</h4>
          <div class="flex gap-2">
            <input
              aria-label="Email address for newsletter"
              class="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-11 text-sm"
              placeholder="Enter your email"
              type="email"
              value=""
            /><button
              class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] bg-primary text-primary-foreground hover:bg-primary/90 rounded-md h-11 px-4"
              type="submit"
            >
              Subscribe
            </button>
          </div>
        </form>
        <div class="flex gap-3">
          <a
            aria-label="facebook"
            class="w-9 h-9 rounded-full bg-muted hover:bg-muted-foreground/10 flex items-center justify-center transition-colors"
            data-state="closed"
            href="https://www.facebook.com/profile.php?id=61582963706737"
            rel="noopener noreferrer"
            target="_blank"
            ><svg class="h-4 w-4" fill="currentColor" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
              ></path></svg></a
          ><a
            aria-label="twitter"
            class="w-9 h-9 rounded-full bg-muted hover:bg-muted-foreground/10 flex items-center justify-center transition-colors"
            data-state="closed"
            href="https://x.com/NeighbrHub"
            rel="noopener noreferrer"
            target="_blank"
            ><svg class="h-4 w-4" fill="currentColor" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
              ></path></svg></a
          ><a
            aria-label="instagram"
            class="w-9 h-9 rounded-full bg-muted hover:bg-muted-foreground/10 flex items-center justify-center transition-colors"
            data-state="closed"
            href="https://www.instagram.com/neighbrhub"
            rel="noopener noreferrer"
            target="_blank"
            ><svg class="h-4 w-4" fill="currentColor" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"
              ></path></svg></a
          ><a
            aria-label="linkedin"
            class="w-9 h-9 rounded-full bg-muted hover:bg-muted-foreground/10 flex items-center justify-center transition-colors"
            data-state="closed"
            href="https://www.linkedin.com/company/neighbrhub/"
            rel="noopener noreferrer"
            target="_blank"
            ><svg class="h-4 w-4" fill="currentColor" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
              ></path></svg></a
          ><a
            aria-label="nextdoor"
            class="w-9 h-9 rounded-full bg-muted hover:bg-muted-foreground/10 flex items-center justify-center transition-colors"
            data-state="closed"
            href="https://nextdoor.com/page/neighbrhub/"
            rel="noopener noreferrer"
            target="_blank"
            ><svg class="h-4 w-4" fill="currentColor" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12.0 1.5C6.201 1.5 1.5 6.201 1.5 12.0c0 5.799 4.701 10.5 10.5 10.5 5.799 0 10.5-4.701 10.5-10.5C22.5 6.201 17.799 1.5 12.0 1.5zm4.95 14.85c0 .414-.336.75-.75.75h-1.05c-.414 0-.75-.336-.75-.75v-4.2c0-1.325-1.075-2.4-2.4-2.4s-2.4 1.075-2.4 2.4v4.2c0 .414-.336.75-.75.75H7.8c-.414 0-.75-.336-.75-.75V11.1c0-2.762 2.238-5.0 5.0-5.0 2.71 0 4.9 2.19 4.9 4.9v5.35z"
              ></path></svg
          ></a>
        </div>
      </div>
      <div>
        <h3 class="font-semibold text-sm text-foreground mb-3">Company</h3>
        <ul class="space-y-2">
          <li>
            <a class="text-sm text-muted-foreground hover:text-primary transition-colors" href="{R}why-us/index.html"
              >About Us</a
            >
          </li>
          <li>
            <a class="text-sm text-muted-foreground hover:text-primary transition-colors" href="{R}contact/index.html"
              >Contact</a
            >
          </li>
          <li>
            <a class="text-sm text-muted-foreground hover:text-primary transition-colors" href="{R}faq/index.html"
              >FAQ</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}auth/index.html?redirect=%2Ffeedback"
              >Feedback</a
            >
          </li>
          <li>
            <a class="text-sm text-muted-foreground hover:text-primary transition-colors" href="{R}press/index.html"
              >Press</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}community-engagement/index.html"
              >Community Engagement</a
            >
          </li>
          <li>
            <a class="text-sm text-muted-foreground hover:text-primary transition-colors" href="{R}partners/index.html"
              >Partners</a
            >
          </li>
        </ul>
      </div>
      <div>
        <h3 class="font-semibold text-sm text-foreground mb-3">Resources</h3>
        <ul class="space-y-2">
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}for-residents/index.html"
              >For Residents</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}for-providers/index.html"
              >For Providers</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}for-young-entrepreneurs/index.html"
              >For Youth</a
            >
          </li>
          <li>
            <a class="text-sm text-muted-foreground hover:text-primary transition-colors" href="{R}install/index.html"
              >Install App</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}premium-partnerships/index.html"
              >Partnerships</a
            >
          </li>
        </ul>
      </div>
      <div class="col-span-2 md:col-span-1">
        <h3 class="font-semibold text-sm text-foreground mb-3">Legal</h3>
        <ul class="space-y-2">
          <li>
            <a class="text-sm text-muted-foreground hover:text-primary transition-colors" href="{R}legal/index.html"
              >Legal Center</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}legal/index.html?tab=privacy"
              >Privacy Policy</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}legal/index.html?tab=terms"
              >Terms of Use</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}legal/index.html?tab=sms"
              >SMS Terms</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}legal/index.html?tab=volunteer-participation"
              >Volunteer Terms</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}safety-guidelines/index.html"
              >Safety Guidelines</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}trust-and-safety/index.html"
              >Trust &amp; Safety</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}legal/index.html?tab=privacy#do-not-sell"
              >Do Not Sell</a
            >
          </li>
        </ul>
      </div>
      <div class="col-span-2 md:col-span-1">
        <h3 class="font-semibold text-sm text-foreground mb-3">Popular in Illinois</h3>
        <ul class="space-y-2">
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}teen-jobs/naperville/index.html"
              >Teen jobs in Naperville</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}teen-jobs/aurora/index.html"
              >Teen jobs in Aurora</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}teen-jobs/bolingbrook/index.html"
              >Teen jobs in Bolingbrook</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}teen-jobs/plainfield/index.html"
              >Teen jobs in Plainfield</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}babysitting-jobs-naperville/index.html"
              >Babysitting in Naperville</a
            >
          </li>
          <li>
            <a
              class="text-sm text-muted-foreground hover:text-primary transition-colors"
              href="{R}lawn-care-jobs-naperville/index.html"
              >Lawn care in Naperville</a
            >
          </li>
          <li>
            <a class="text-sm text-muted-foreground hover:text-primary transition-colors" href="{R}guides/index.html"
              >Guides</a
            >
          </li>
        </ul>
      </div>
    </div>
    <div class="border-t mt-8 pt-6">
      <div class="flex flex-col sm:flex-row gap-3 sm:gap-6 justify-center items-center text-sm text-muted-foreground">
        <a class="flex items-center gap-2 hover:text-primary transition-colors" href="mailto:support@neighbrhub.com"
          ><svg
            class="lucide lucide-mail h-4 w-4 flex-shrink-0"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect height="16" rx="2" width="20" x="2" y="4"></rect>
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg
          ><span>support@neighbrhub.com</span></a
        ><a class="flex items-center gap-2 hover:text-primary transition-colors" href="tel:1-855-6344427"
          ><svg
            class="lucide lucide-phone h-4 w-4 flex-shrink-0"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
            ></path></svg
          ><span>1-855-NEIGHBR</span></a
        >
        <div class="flex items-center gap-2">
          <svg
            class="lucide lucide-map-pin h-4 w-4 flex-shrink-0"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"
            ></path>
            <circle cx="12" cy="10" r="3"></circle></svg
          ><span>Currently Available in Illinois</span>
        </div>
      </div>
    </div>
    <div class="border-t mt-6 pt-6">
      <div class="flex flex-col sm:flex-row gap-3 sm:gap-6 justify-center items-center text-xs text-muted-foreground">
        <a class="flex items-center gap-2 hover:text-primary transition-colors" href="{R}trust-and-safety/index.html"
          ><svg
            class="lucide lucide-shield-check h-3.5 w-3.5 text-primary"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
            ></path>
            <path d="m9 12 2 2 4-4"></path></svg
          ><span>Payments &amp; ID secured by Stripe</span></a
        ><span aria-hidden="true" class="hidden sm:inline text-muted-foreground">·</span
        ><a class="flex items-center gap-2 hover:text-primary transition-colors" href="{R}legal/index.html?tab=privacy"
          ><svg
            class="lucide lucide-eye-off h-3.5 w-3.5 text-primary"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"
            ></path>
            <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"></path>
            <path
              d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"
            ></path>
            <path d="m2 2 20 20"></path></svg
          ><span>We don't sell your data</span></a
        ><span aria-hidden="true" class="hidden sm:inline text-muted-foreground">·</span
        ><span class="flex items-center gap-2"
          ><svg
            class="lucide lucide-badge-x h-3.5 w-3.5 text-primary"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
            ></path>
            <line x1="15" x2="9" y1="9" y2="15"></line>
            <line x1="9" x2="15" y1="9" y2="15"></line></svg
          ><span>No third-party ads</span></span
        >
      </div>
    </div>
    <div class="border-t mt-6 pt-6">
      <div class="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
        <span class="text-xs text-muted-foreground">Supported by</span
        ><a
          aria-label="ElevenLabs Grants"
          class="inline-flex items-center opacity-90 transition-opacity hover:opacity-100"
          href="https://elevenlabs.io/startup-grants"
          rel="noopener noreferrer"
          target="_blank"
          ><img
            alt="ElevenLabs Grants"
            class="h-6 md:h-7 w-auto dark:hidden"
            loading="lazy"
            src="{R}assets/img/elevenlabs-grants.webp" /><img
            alt="ElevenLabs Grants"
            class="h-6 md:h-7 w-auto hidden dark:block"
            loading="lazy"
            src="{R}assets/img/elevenlabs-grants-white.webp"
        /></a>
      </div>
    </div>
    <div class="border-t mt-6 pt-6">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div class="flex items-center gap-4">
          <p class="text-xs text-muted-foreground text-center sm:text-left">
            © 2026 NeighbrHub™ · Secured by Stripe · Background Verified · All rights reserved.
          </p>
        </div>
        <div class="flex items-center gap-3 text-xs text-muted-foreground">
          <span
            >Images:
            <a
              class="underline hover:text-primary transition-colors"
              href="https://unsplash.com"
              rel="noopener noreferrer"
              target="_blank"
              >Unsplash</a
            ></span
          ><span aria-hidden="true" class="text-muted-foreground">·</span
          ><span class="font-mono text-[10px] text-muted-foreground"
            ><span>v1.0.0<span class="ml-1">(337fd49)</span></span
            ><br /><span>Published: Nov 15, 2026, 6:51 PM</span></span
          >
        </div>
      </div>
    </div>
  </div>
</footer>
`;

NH.tpl.chatButton = `
<button
  aria-label="Open help chat"
  class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] bg-primary text-primary-foreground hover:bg-primary/90 floating-action fixed bottom-24 right-4 md:bottom-6 md:right-6 w-14 h-14 rounded-full shadow-lg z-50"
>
  <svg
    class="lucide lucide-message-circle w-6 h-6"
    fill="none"
    height="24"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    stroke-width="2"
    viewbox="0 0 24 24"
    width="24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path>
  </svg>
</button>
`;

NH.tpl.feedbackButton = `
<button
  aria-label="Send Feedback"
  class="items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] floating-action fixed bottom-20 left-4 md:bottom-6 md:left-6 w-14 h-14 rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.3)] z-50 bg-primary text-primary-foreground hover:bg-primary/90 border-2 border-primary-foreground/20 hidden md:inline-flex"
>
  <svg
    class="lucide lucide-message-square-text w-6 h-6"
    fill="none"
    height="24"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    stroke-width="2"
    viewbox="0 0 24 24"
    width="24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    <path d="M13 8H7"></path>
    <path d="M17 12H7"></path>
  </svg>
</button>
`;

NH.tpl.cookieBanner = `
<div
  aria-label="Cookie consent"
  class="fixed z-[45] bg-card shadow-lg animate-in slide-in-from-bottom-4 duration-500 left-2 right-2 bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] rounded-xl border border-border p-3 md:left-0 md:right-0 md:bottom-0 md:rounded-none md:border-0 md:border-t md:p-6"
  role="dialog"
>
  <div class="w-full md:px-6 lg:px-10 xl:px-12 flex flex-row items-center gap-2 sm:gap-4">
    <div class="flex-1 min-w-0 text-xs md:text-sm text-muted-foreground">
      <p>
        <span class="hidden md:inline"
          >We use cookies and similar technologies to improve your experience, analyze site traffic, and personalize
          content. By continuing to use NeighbrHub, you agree to our </span
        ><span class="md:hidden">We use cookies. See our </span
        ><a class="underline text-primary hover:text-primary/80" href="{R}legal/index.html?tab=cookies"
          >Cookie Policy</a
        >
        <span class="hidden md:inline">and our </span><span class="md:hidden">· </span
        ><a class="underline text-primary hover:text-primary/80" href="{R}legal/index.html?tab=privacy">Privacy</a>
        <span class="hidden md:inline">and </span><span class="md:hidden">· </span
        ><a class="underline text-primary hover:text-primary/80" href="{R}legal/index.html?tab=terms">Terms</a>.
      </p>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      <button
        class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 rounded-md px-3 min-h-9"
      >
        Decline</button
      ><button
        class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-3 min-h-9"
      >
        Accept<span class="hidden sm:inline"> All</span></button
      ><button
        aria-label="Close cookie consent banner"
        class="hidden sm:inline-flex p-2 rounded-md text-muted-foreground hover:text-foreground transition-colors shrink-0"
      >
        <svg
          class="lucide lucide-x h-4 w-4"
          fill="none"
          height="24"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          viewbox="0 0 24 24"
          width="24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M18 6 6 18"></path>
          <path d="m6 6 12 12"></path>
        </svg>
      </button>
    </div>
  </div>
</div>
`;

// Header menus: where each opens relative to its button (like the real site),
// and what is inside.
NH.tpl.menus = {};

NH.tpl.menus["knowmore"] = {
  side: "bottom",
  align: "end",
  offset: 4,
  z: 50,
  html: `
<div
  aria-orientation="vertical"
  class="min-w-[8rem] overflow-hidden rounded-md border text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 mt-2 w-[600px] p-4 z-50 bg-card"
  data-align="end"
  data-orientation="vertical"
  data-radix-menu-content=""
  data-side="bottom"
  data-state="open"
  dir="ltr"
  role="menu"
  style="outline: none"
  tabindex="-1"
>
  <div class="grid grid-cols-3 gap-6">
    <div>
      <div class="px-2 py-1.5 mb-2 text-xs font-bold text-primary">Resources</div>
      <div class="space-y-1">
        <a href="{R}for-residents/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            For Residents
          </div></a
        ><a href="{R}for-providers/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            For Providers
          </div></a
        ><a href="{R}for-young-entrepreneurs/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            For Young Entrepreneurs
          </div></a
        ><a href="{R}community-engagement/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            Community Engagement
          </div></a
        ><a href="{R}premium-partnerships/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            Premium Partnerships
          </div></a
        ><a href="{R}partners/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            Our Partners
          </div></a
        >
      </div>
    </div>
    <div>
      <div class="px-2 py-1.5 mb-2 text-xs font-bold text-primary">Company</div>
      <div class="space-y-1">
        <a href="{R}why-us/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            About Us
          </div></a
        ><a href="{R}contact/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            Contact Us
          </div></a
        ><a href="{R}faq/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            FAQ
          </div></a
        ><a href="{R}auth/index.html?redirect=%2Ffeedback"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            Give Feedback
          </div></a
        >
      </div>
    </div>
    <div>
      <div class="px-2 py-1.5 mb-2 text-xs font-bold text-primary">Legal &amp; Safety</div>
      <div class="space-y-1">
        <a href="{R}legal/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            Legal Center
          </div></a
        ><a href="{R}safety-guidelines/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            Safety Guidelines
          </div></a
        ><a href="{R}trust-and-safety/index.html"
          ><div
            class="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 cursor-pointer"
            data-orientation="vertical"
            data-radix-collection-item=""
            role="menuitem"
            tabindex="-1"
          >
            Trust &amp; Safety
          </div></a
        >
      </div>
    </div>
  </div>
</div>
`,
};

NH.tpl.menus["jobs"] = {
  side: "bottom",
  align: "center",
  offset: 8,
  z: 50,
  html: `
<div
  aria-orientation="vertical"
  class="min-w-[8rem] overflow-hidden border text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 w-[600px] max-w-[calc(100vw-2rem)] p-4 z-50 bg-card rounded-2xl shadow-2xl"
  data-align="center"
  data-orientation="vertical"
  data-radix-menu-content=""
  data-side="bottom"
  data-state="open"
  dir="ltr"
  role="menu"
  style="outline: none"
  tabindex="-1"
>
  <div class="grid grid-cols-2 gap-2">
    <a href="{R}search-jobs-marketing/index.html"
      ><div
        class="relative select-none rounded-sm px-2 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 flex flex-col items-start gap-0.5 py-2.5 cursor-pointer"
        data-orientation="vertical"
        data-radix-collection-item=""
        role="menuitem"
        tabindex="-1"
      >
        <div class="flex items-center gap-2 font-semibold text-sm">
          <svg
            class="lucide lucide-search w-4 h-4"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path></svg
          >Search Jobs
        </div>
        <div class="text-xs text-muted-foreground pl-6">Find work nearby in seconds.</div>
      </div></a
    ><a href="{R}post-job-marketing/index.html"
      ><div
        class="relative select-none rounded-sm px-2 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 flex flex-col items-start gap-0.5 py-2.5 cursor-pointer"
        data-orientation="vertical"
        data-radix-collection-item=""
        role="menuitem"
        tabindex="-1"
      >
        <div class="flex items-center gap-2 font-semibold text-sm">
          <svg
            class="lucide lucide-users w-4 h-4"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg
          >Search Providers
        </div>
        <div class="text-xs text-muted-foreground pl-6">Browse trusted neighbors.</div>
      </div></a
    ><a href="{R}volunteer/index.html"
      ><div
        class="relative select-none rounded-sm px-2 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 flex flex-col items-start gap-0.5 py-2.5 cursor-pointer"
        data-orientation="vertical"
        data-radix-collection-item=""
        role="menuitem"
        tabindex="-1"
      >
        <div class="flex items-center gap-2 font-semibold text-sm">
          <svg
            class="lucide lucide-heart w-4 h-4"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
            ></path></svg
          >Volunteer Opportunities
        </div>
        <div class="text-xs text-muted-foreground pl-6">Find ways to help nearby.</div>
      </div></a
    ><a href="{R}auth/index.html?redirect=%2Fmy-volunteering"
      ><div
        class="relative select-none rounded-sm px-2 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 flex flex-col items-start gap-0.5 py-2.5 cursor-pointer"
        data-orientation="vertical"
        data-radix-collection-item=""
        data-tour="volunteering"
        role="menuitem"
        tabindex="-1"
      >
        <div class="flex items-center gap-2 font-semibold text-sm">
          <svg
            class="lucide lucide-heart w-4 h-4"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
            ></path></svg
          >My Volunteering
        </div>
        <div class="text-xs text-muted-foreground pl-6">Your signups and hours.</div>
      </div></a
    ><a href="{R}auth/index.html?redirect=%2Fvolunteer-matches"
      ><div
        class="relative select-none rounded-sm px-2 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 flex flex-col items-start gap-0.5 py-2.5 cursor-pointer"
        data-orientation="vertical"
        data-radix-collection-item=""
        role="menuitem"
        tabindex="-1"
      >
        <div class="flex items-center gap-2 font-semibold text-sm">
          <svg
            class="lucide lucide-sparkles w-4 h-4"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
            ></path>
            <path d="M20 3v4"></path>
            <path d="M22 5h-4"></path>
            <path d="M4 17v2"></path>
            <path d="M5 18H3"></path></svg
          >My Volunteer Matches
        </div>
        <div class="text-xs text-muted-foreground pl-6">Opportunities picked for you.</div>
      </div></a
    ><a href="{R}interno/coming-soon/index.html"
      ><div
        class="relative select-none rounded-sm px-2 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 flex flex-col items-start gap-0.5 py-2.5 cursor-pointer"
        data-orientation="vertical"
        data-radix-collection-item=""
        role="menuitem"
        tabindex="-1"
      >
        <div class="flex items-center gap-2 font-semibold text-sm">
          <svg
            class="lucide lucide-graduation-cap w-4 h-4"
            fill="none"
            height="24"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewbox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"
            ></path>
            <path d="M22 10v6"></path>
            <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"></path></svg
          >Internships
        </div>
        <div class="text-xs text-muted-foreground pl-6">Interno by NeighbrHub — same account.</div>
      </div></a
    >
  </div>
</div>
`,
};

NH.tpl.menus["jobs-mobile"] = {
  side: "top",
  align: "center",
  offset: 4,
  z: 100,
  html: `
<div
  aria-orientation="vertical"
  class="z-[100] min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 mb-2 w-56"
  data-align="center"
  data-orientation="vertical"
  data-radix-menu-content=""
  data-side="top"
  data-state="open"
  dir="ltr"
  role="menu"
  style="outline: none"
  tabindex="-1"
>
  <a href="{R}search-jobs-marketing/index.html"
    ><div
      class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
      data-orientation="vertical"
      data-radix-collection-item=""
      role="menuitem"
      tabindex="-1"
    >
      <svg
        class="lucide lucide-search w-4 h-4 mr-2"
        fill="none"
        height="24"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        viewbox="0 0 24 24"
        width="24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="11" cy="11" r="8"></circle>
        <path d="m21 21-4.3-4.3"></path></svg
      >Search Jobs
    </div></a
  ><a href="{R}post-job-marketing/index.html"
    ><div
      class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
      data-orientation="vertical"
      data-radix-collection-item=""
      role="menuitem"
      tabindex="-1"
    >
      <svg
        class="lucide lucide-users w-4 h-4 mr-2"
        fill="none"
        height="24"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        viewbox="0 0 24 24"
        width="24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg
      >Search Providers
    </div></a
  >
  <div aria-orientation="horizontal" class="-mx-1 my-1 h-px bg-muted" role="separator"></div>
  <div class="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Volunteering</div>
  <a href="{R}volunteer/index.html"
    ><div
      class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
      data-orientation="vertical"
      data-radix-collection-item=""
      role="menuitem"
      tabindex="-1"
    >
      <svg
        class="lucide lucide-heart w-4 h-4 mr-2"
        fill="none"
        height="24"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        viewbox="0 0 24 24"
        width="24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
        ></path></svg
      >Volunteer Opportunities
    </div></a
  ><a href="{R}auth/index.html?redirect=%2Fmy-volunteering"
    ><div
      class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
      data-orientation="vertical"
      data-radix-collection-item=""
      role="menuitem"
      tabindex="-1"
    >
      <svg
        class="lucide lucide-heart w-4 h-4 mr-2"
        fill="none"
        height="24"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        viewbox="0 0 24 24"
        width="24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
        ></path></svg
      >My Volunteering
    </div></a
  ><a href="{R}auth/index.html?redirect=%2Fvolunteer-matches"
    ><div
      class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-accent/50 focus:bg-accent/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
      data-orientation="vertical"
      data-radix-collection-item=""
      role="menuitem"
      tabindex="-1"
    >
      <svg
        class="lucide lucide-sparkles w-4 h-4 mr-2"
        fill="none"
        height="24"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        viewbox="0 0 24 24"
        width="24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
        ></path>
        <path d="M20 3v4"></path>
        <path d="M22 5h-4"></path>
        <path d="M4 17v2"></path>
        <path d="M5 18H3"></path></svg
      >My Volunteer Matches
    </div></a
  >
</div>
`,
};

NH.tpl.chatPanel = `
<div
  class="rounded-xl border bg-card text-card-foreground hover:shadow-md transition-shadow floating-action fixed bottom-24 right-4 md:bottom-6 md:right-6 w-[calc(100vw-2rem)] max-w-[380px] h-[min(500px,calc(100vh-6rem))] shadow-xl z-50 flex flex-col"
>
  <div class="flex items-center justify-between p-4 border-b">
    <div class="flex items-center gap-2">
      <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
        <svg
          class="lucide lucide-message-circle w-4 h-4 text-primary-foreground"
          fill="none"
          height="24"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          viewbox="0 0 24 24"
          width="24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path>
        </svg>
      </div>
      <div>
        <h3 class="font-semibold text-sm">NeighbrHub Help</h3>
        <p class="text-xs text-muted-foreground">Ask me anything</p>
      </div>
    </div>
    <button
      aria-label="Close help chat"
      class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] hover:bg-accent hover:text-accent-foreground h-10 w-10"
    >
      <svg
        class="lucide lucide-x w-4 h-4"
        fill="none"
        height="24"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        viewbox="0 0 24 24"
        width="24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M18 6 6 18"></path>
        <path d="m6 6 12 12"></path>
      </svg>
    </button>
  </div>
  <div
    class="relative overflow-hidden flex-1 p-4"
    dir="ltr"
    style="position: relative; --radix-scroll-area-corner-width: 0px; --radix-scroll-area-corner-height: 0px"
  >
    <style>
      [data-radix-scroll-area-viewport] {
        scrollbar-width: none;
        -ms-overflow-style: none;
        -webkit-overflow-scrolling: touch;
      }
      [data-radix-scroll-area-viewport]::-webkit-scrollbar {
        display: none;
      }
    </style>
    <div class="h-full w-full rounded-[inherit]" data-radix-scroll-area-viewport="" style="overflow: hidden scroll">
      <div data-chat-log="" style="min-width: 100%; display: table">
        <div class="flex gap-3 mb-4 justify-start">
          <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <span class="text-primary-foreground text-sm font-semibold">AI</span>
          </div>
          <div class="max-w-[80%] rounded-lg px-4 py-2 break-words bg-secondary text-secondary-foreground">
            <p class="text-sm whitespace-pre-wrap">Hi! I'm your NeighbrHub assistant. How can I help you today?</p>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="p-4 border-t">
    <form class="flex gap-2" data-chat-form="">
      <input
        class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm flex-1"
        placeholder="Type your question..."
        value=""
      /><button
        class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] bg-primary text-primary-foreground hover:bg-primary/90 h-10 w-10"
        disabled=""
        type="submit"
      >
        <svg
          class="lucide lucide-send w-4 h-4"
          fill="none"
          height="24"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          viewbox="0 0 24 24"
          width="24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"
          ></path>
          <path d="m21.854 2.147-10.94 10.939"></path>
        </svg>
      </button>
    </form>
  </div>
</div>
`;

// One message in the help chat: {text} is filled in.
NH.tpl.chatAI = `
<div class="flex gap-3 mb-4 justify-start">
  <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
    <span class="text-primary-foreground text-sm font-semibold">AI</span>
  </div>
  <div class="max-w-[80%] rounded-lg px-4 py-2 break-words bg-secondary text-secondary-foreground">
    <p class="text-sm whitespace-pre-wrap">{text}</p>
  </div>
</div>
`;

NH.tpl.chatUser = `
<div class="flex gap-3 mb-4 justify-end">
  <div class="max-w-[80%] rounded-lg px-4 py-2 break-words bg-primary text-primary-foreground">
    <p class="text-sm whitespace-pre-wrap">{text}</p>
  </div>
  <div class="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
    <span class="text-secondary-foreground text-sm font-semibold">You</span>
  </div>
</div>
`;

NH.tpl.dialogOverlay = `
<div
  aria-hidden="true"
  class="fixed inset-0 z-[70] bg-scrim/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
  data-aria-hidden="true"
  data-state="open"
  style="pointer-events: auto"
></div>
`;

NH.tpl.feedbackDialog = `
<div
  class="fixed left-[50%] top-[50%] z-[70] grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-lg max-h-[90vh] overflow-y-auto"
  data-state="open"
  role="dialog"
  style="pointer-events: auto"
  tabindex="-1"
>
  <div class="flex flex-col space-y-1.5 text-center sm:text-left">
    <h2 class="text-lg font-semibold leading-none tracking-tight">Submit Feedback</h2>
    <p class="text-sm text-muted-foreground">
      Help us improve NeighbrHub by sharing your feedback, reporting bugs, or suggesting features
    </p>
  </div>
  <form class="space-y-5" data-feedback-form="">
    <div class="space-y-2">
      <label
        class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        for="dialog-guest-email"
        >Your Email *</label
      ><input
        class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
        id="dialog-guest-email"
        placeholder="your@email.com"
        type="email"
        value=""
      />
    </div>
    <div class="space-y-2">
      <label class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >Feedback Type *</label
      >
      <div aria-required="false" class="grid gap-2" dir="ltr" role="radiogroup" style="outline: none" tabindex="0">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label
            class="font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center space-x-2 p-3 rounded-lg border-2 cursor-pointer transition-colors text-sm border-border hover:border-primary/50"
            for="dialog-feedback"
            ><button
              aria-checked="false"
              class="aspect-square h-5 w-5 rounded-full border-2 border-primary bg-background text-primary shadow-sm ring-offset-background transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary"
              data-radix-collection-item=""
              data-state="unchecked"
              id="dialog-feedback"
              role="radio"
              tabindex="-1"
              type="button"
              value="feedback"
            ></button
            ><input
              aria-hidden="true"
              style="
                position: absolute;
                pointer-events: none;
                opacity: 0;
                margin: 0px;
                transform: translateX(-100%);
                width: 20px;
                height: 20px;
              "
              tabindex="-1"
              type="radio"
              value="feedback"
            /><svg
              class="lucide lucide-message-square h-4 w-4 shrink-0"
              fill="none"
              height="24"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              viewbox="0 0 24 24"
              width="24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg
            ><span class="font-medium">Feedback</span></label
          ><label
            class="font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center space-x-2 p-3 rounded-lg border-2 cursor-pointer transition-colors text-sm border-border hover:border-primary/50"
            for="dialog-bug"
            ><button
              aria-checked="false"
              class="aspect-square h-5 w-5 rounded-full border-2 border-primary bg-background text-primary shadow-sm ring-offset-background transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary"
              data-radix-collection-item=""
              data-state="unchecked"
              id="dialog-bug"
              role="radio"
              tabindex="-1"
              type="button"
              value="bug"
            ></button
            ><input
              aria-hidden="true"
              style="
                position: absolute;
                pointer-events: none;
                opacity: 0;
                margin: 0px;
                transform: translateX(-100%);
                width: 20px;
                height: 20px;
              "
              tabindex="-1"
              type="radio"
              value="bug"
            /><svg
              class="lucide lucide-bug h-4 w-4 shrink-0"
              fill="none"
              height="24"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              viewbox="0 0 24 24"
              width="24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="m8 2 1.88 1.88"></path>
              <path d="M14.12 3.88 16 2"></path>
              <path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"></path>
              <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"></path>
              <path d="M12 20v-9"></path>
              <path d="M6.53 9C4.6 8.8 3 7.1 3 5"></path>
              <path d="M6 13H2"></path>
              <path d="M3 21c0-2.1 1.7-3.9 3.8-4"></path>
              <path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"></path>
              <path d="M22 13h-4"></path>
              <path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"></path></svg
            ><span class="font-medium">Bug</span></label
          ><label
            class="font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center space-x-2 p-3 rounded-lg border-2 cursor-pointer transition-colors text-sm border-border hover:border-primary/50"
            for="dialog-recommendation"
            ><button
              aria-checked="false"
              class="aspect-square h-5 w-5 rounded-full border-2 border-primary bg-background text-primary shadow-sm ring-offset-background transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary"
              data-radix-collection-item=""
              data-state="unchecked"
              id="dialog-recommendation"
              role="radio"
              tabindex="-1"
              type="button"
              value="recommendation"
            ></button
            ><input
              aria-hidden="true"
              style="
                position: absolute;
                pointer-events: none;
                opacity: 0;
                margin: 0px;
                transform: translateX(-100%);
                width: 20px;
                height: 20px;
              "
              tabindex="-1"
              type="radio"
              value="recommendation"
            /><svg
              class="lucide lucide-lightbulb h-4 w-4 shrink-0"
              fill="none"
              height="24"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              viewbox="0 0 24 24"
              width="24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"
              ></path>
              <path d="M9 18h6"></path>
              <path d="M10 22h4"></path></svg
            ><span class="font-medium">Feature</span></label
          >
        </div>
      </div>
    </div>
    <div class="space-y-2">
      <label
        class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        for="dialog-title"
        >Title *</label
      ><input
        class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
        id="dialog-title"
        placeholder="Brief summary of your feedback"
        value=""
      />
    </div>
    <div class="space-y-2">
      <label
        class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        for="dialog-description"
        >Description *</label
      ><textarea
        class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        id="dialog-description"
        maxlength="2000"
        placeholder="Provide detailed information..."
        rows="5"
      ></textarea>
      <div class="flex justify-between items-center"><p class="text-xs text-muted-foreground ml-auto">0/2000</p></div>
    </div>
    <div class="flex items-start space-x-3 p-3 rounded-lg border bg-muted/30">
      <button
        aria-checked="false"
        class="peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
        data-state="unchecked"
        id="dialog-contactPermission"
        role="checkbox"
        type="button"
        value="on"
      ></button
      ><input
        aria-hidden="true"
        style="
          position: absolute;
          pointer-events: none;
          opacity: 0;
          margin: 0px;
          transform: translateX(-100%);
          width: 16px;
          height: 16px;
        "
        tabindex="-1"
        type="checkbox"
        value="on"
      />
      <div class="space-y-0.5">
        <label
          class="peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm font-medium cursor-pointer"
          for="dialog-contactPermission"
          >Allow us to contact you</label
        >
        <p class="text-xs text-muted-foreground">We won't follow up about this feedback</p>
      </div>
    </div>
    <div class="flex gap-3 pt-2">
      <button
        class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
        type="button"
      >
        Cancel</button
      ><button
        class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 active:scale-[0.97] bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 flex-1"
        type="submit"
      >
        Submit Feedback
      </button>
    </div>
  </form>
  <button
    class="absolute right-4 top-4 rounded-sm ring-offset-background transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none bg-primary/10 hover:bg-primary/20 p-2"
    type="button"
  >
    <svg
      class="lucide lucide-x h-5 w-5 text-foreground"
      fill="none"
      height="24"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2"
      viewbox="0 0 24 24"
      width="24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M18 6 6 18"></path>
      <path d="m6 6 12 12"></path></svg
    ><span class="sr-only">Close</span>
  </button>
</div>
`;

// A toast: {variant} is "" or the destructive (red) classes.
NH.tpl.toast = `
<li
  class="group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full {variant}"
  data-radix-collection-item=""
  data-state="open"
  data-swipe-direction="right"
  data-toast=""
  style="user-select: none; touch-action: none"
  tabindex="0"
>
  <div class="grid gap-1">
    <div class="text-sm font-semibold">{title}</div>
    <div class="text-sm opacity-90">{description}</div>
  </div>
  <button
    class="absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600"
    data-radix-toast-announce-exclude=""
    toast-close=""
    type="button"
  >
    <svg
      class="lucide lucide-x h-4 w-4"
      fill="none"
      height="24"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2"
      viewbox="0 0 24 24"
      width="24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M18 6 6 18"></path>
      <path d="m6 6 12 12"></path>
    </svg>
  </button>
</li>
`;


// Class lists for the phone bottom bar buttons (the current page's is orange).
NH.bottomNavActive = "bg-primary text-primary-foreground shadow-md";
NH.bottomNavInactive = "text-muted-foreground hover:text-foreground hover:bg-muted/50";

NH.headerHTML = function (active) {
  var box = document.createElement("div");
  box.innerHTML = NH.fill(NH.tpl.header);
  box.querySelectorAll('[data-nav="' + active + '"]').forEach(function (el) {
    if (el.classList.contains("nav-mega-tab")) {
      el.setAttribute("data-active", "true");
    } else {
      NH.bottomNavInactive.split(" ").forEach(function (c) { el.classList.remove(c); });
      NH.bottomNavActive.split(" ").forEach(function (c) { el.classList.add(c); });
    }
  });
  return box.innerHTML;
};

// <site-header active="home"> and <site-footer>: replaced by the real markup as
// soon as the browser reads them, so there is no flash.
customElements.define(
  "site-header",
  class extends HTMLElement {
    connectedCallback() {
      this.outerHTML = NH.headerHTML(this.getAttribute("active") || "none");
    }
  }
);
customElements.define(
  "site-footer",
  class extends HTMLElement {
    connectedCallback() {
      this.outerHTML = NH.fill(NH.tpl.footer);
    }
  }
);
