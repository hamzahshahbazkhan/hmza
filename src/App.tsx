import { lazy, Suspense, useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { PromptLine } from "./components/prompt-line";
import { Nav } from "./components/nav";
import { LeftScrollbar } from "./components/left-scrollbar";
import { EyeArt } from "./components/eye-art";
import { PageGlitch } from "./components/page-glitch";
import { HomePage } from "./components/pages/home";
import { AboutPage } from "./components/pages/about";
import { ProjectsPage } from "./components/pages/projects";
import { ContactPage } from "./components/pages/contacts";

const BlogsPage = lazy(() =>
  import("./components/pages/blogs").then((m) => ({ default: m.BlogsPage })),
);
const BlogPostPage = lazy(() =>
  import("./components/pages/blog-post").then((m) => ({
    default: m.BlogPostPage,
  })),
);
const RandomPage = lazy(() =>
  import("./components/pages/random").then((m) => ({ default: m.RandomPage })),
);

import { getBlogBySlug } from "./utils/blogParser";
import styles from "./styles/terminal.module.css";

type PageKey =
  | "home"
  | "about"
  | "projects"
  | "blogs"
  | "blog-post"
  | "contact"
  | "random";

// Component for individual blog posts that can access URL params
function BlogPostWrapper() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <div>Blog not found</div>;
  }

  const blog = getBlogBySlug(slug);

  if (!blog) {
    return <div>Blog not found</div>;
  }

  return <BlogPostPage blog={blog} active={true} />;
}

function AppContent() {
  const location = useLocation();
  const [active, setActive] = useState<PageKey>("home");

  // Update active page based on current route
  useEffect(() => {
    const path = location.pathname;
    if (path === "/") {
      setActive("home");
    } else if (path === "/about") {
      setActive("about");
    } else if (path === "/projects") {
      setActive("projects");
    } else if (path === "/blogs") {
      setActive("blogs");
    } else if (path === "/random") {
      setActive("random");
    } else if (path.startsWith("/blog/")) {
      setActive("blog-post");
    } else if (path === "/contact") {
      setActive("contact");
    }
  }, [location.pathname]);



  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  const fullName = "Hamzah Khan";
  const [typedName, setTypedName] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setTypedName(fullName.slice(0, i));
      if (i >= fullName.length) {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 150);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className={styles.terminal} aria-label="khanhamza">
      <EyeArt />
      <PageGlitch key={location.pathname} />
      <LeftScrollbar />
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.grainRough} aria-hidden="true" />
      <svg className={styles.svgDefs} aria-hidden="true" focusable="false">
        <defs>
          <filter
            id="textRoughen"
            x="-2%"
            y="-2%"
            width="104%"
            height="104%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="2"
              seed="4"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="0.65"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div
        className={`${styles.container} ${loaded ? styles.loaded : ""}`}
        data-page-content
      >
        {active === "home" && (
          <>
            {/* prompt: whoami */}
            <PromptLine command="whoami" />
            <div className={styles.output}>
              <Link to="/" className={styles.outputLink}>
                {typedName}
                {isTyping ? (
                  <span className={styles.typeCursor} aria-hidden="true" />
                ) : null}
              </Link>
            </div>
            {/* second prompt: ls */}
            <PromptLine command="ls" />
          </>
        )}
        <Nav active={active} />

        <Suspense fallback={null}>
          <Routes>
           <Route path="/" element={<HomePage />} />
           <Route
             path="/about"
             element={<AboutPage />}
           />
           <Route
             path="/projects"
             element={<ProjectsPage />}
           />
           <Route
             path="/contact"
             element={<ContactPage />}
           />
            <Route
              path="/blogs"
              element={<BlogsPage />}
            />
            <Route
              path="/random"
              element={<RandomPage />}
            />
            <Route path="/blog/:slug" element={<BlogPostWrapper />} />
           <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
    </main>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
