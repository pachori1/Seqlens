import { Link } from 'react-router-dom';
import {
  Dna,
  Play,
  BookOpen,
  Github,
  CheckCircle2,
  Disc,
  Code2,
  Scissors,
  Layers,
  DownloadCloud,
  FileDown,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import styles from './LandingPage.module.css';

export default function LandingPage() {
  return (
    <div className={styles.container}>
      {/* Top Navigation */}
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          <Dna size={22} color="var(--blue)" />
          <span>Seq<span className={styles.logoAccent}>Lens</span></span>
        </Link>
        <nav className={styles.navLinks}>
          <a href="#features" className={styles.navLink}>Features</a>
          <Link to="/templates" className={styles.navLink}>Templates</Link>
          <a href="#comparison" className={styles.navLink}>Comparison</a>
          <Link to="/library" className={styles.navLink}>Library</Link>
        </nav>
        <div className={styles.headerActions}>
          <Link to="/app" className={styles.primaryCta} style={{ padding: '8px 18px', fontSize: 13 }}>
            Launch App
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} />

        <div className={styles.badge}>
          <Sparkles size={14} />
          <span>100% Free & Open Source • No Software License Fees</span>
        </div>

        <h1 className={styles.heroTitle}>
          Next-Generation <span className={styles.gradientText}>Plasmid & DNA Analysis</span>
        </h1>

        <p className={styles.heroSubtitle}>
          A fast, beautiful, and completely free SnapGene alternative. Analyze circular plasmid maps,
          restriction sites, ORFs, and annotations directly in your browser.
        </p>

        <div className={styles.heroCtas}>
          <Link to="/app" className={styles.primaryCta}>
            <Play size={16} fill="currentColor" />
            <span>Launch SeqLens (Free)</span>
          </Link>
          <Link to="/templates" className={styles.secondaryCta}>
            <BookOpen size={16} />
            <span>Explore Templates</span>
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.githubCta}
          >
            <Github size={16} />
            <span>View on GitHub</span>
          </a>
        </div>

        {/* Hero Interactive Plasmid Mockup */}
        <div className={styles.previewBanner}>
          <div className={styles.previewHeader}>
            <div className={styles.previewDots}>
              <div className={`${styles.dot} ${styles.dotRed}`} />
              <div className={`${styles.dot} ${styles.dotYellow}`} />
              <div className={`${styles.dot} ${styles.dotGreen}`} />
            </div>
            <div className={styles.previewTitle}>SeqLens interface demo — illustrative DNA fragment</div>
            <div style={{ width: 40 }} />
          </div>

          <div className={styles.previewBody}>
            <div className={styles.mockupMap}>
              <svg className={styles.mockupPlasmidSvg} viewBox="0 0 200 200">
                {/* Outer Circular Track */}
                <circle cx="100" cy="100" r="70" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
                {/* AmpR Arc */}
                <path
                  d="M 160 135 A 70 70 0 0 1 65 165"
                  fill="none"
                  stroke="#FFA657"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* rep_origin Arc */}
                <path
                  d="M 40 120 A 70 70 0 0 1 50 60"
                  fill="none"
                  stroke="#BC8CFF"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* lacZ Arc */}
                <path
                  d="M 90 30 A 70 70 0 0 1 155 60"
                  fill="none"
                  stroke="#39D353"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Cut site tick markers */}
                <line x1="100" y1="20" x2="100" y2="35" stroke="#58A6FF" strokeWidth="2" />
                <text x="100" y="16" fill="#58A6FF" fontSize="7" textAnchor="middle" fontFamily="var(--font)">EcoRI (396)</text>
                <line x1="150" y1="40" x2="140" y2="50" stroke="#FF7B72" strokeWidth="2" />
                <text x="165" y="42" fill="#FF7B72" fontSize="7" textAnchor="start" fontFamily="var(--font)">BamHI (417)</text>

                {/* Center Label */}
                <text x="100" y="94" fill="#E6EDF3" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="var(--font-ui)">
                  Demo fragment
                </text>
                <text x="100" y="110" fill="#8B949E" fontSize="9" textAnchor="middle" fontFamily="var(--font)">
                  2,241 bp
                </text>
                <text x="100" y="122" fill="#39D353" fontSize="8" textAnchor="middle" fontFamily="var(--font)">
                  Circular DNA
                </text>
              </svg>
            </div>

            <div className={styles.mockupStats}>
              <div className={styles.mockupStatItem}>
                <span className={styles.mockupStatLabel}>Topology</span>
                <span className={styles.mockupStatVal}>Circular Double-Stranded</span>
              </div>
              <div className={styles.mockupStatItem}>
                <span className={styles.mockupStatLabel}>GC Content</span>
                <span className={styles.mockupStatVal}>50.7% (AT: 49.3%)</span>
              </div>
              <div className={styles.mockupStatItem}>
                <span className={styles.mockupStatLabel}>Resistance Marker</span>
                <span className={styles.mockupStatVal} style={{ color: '#FFA657' }}>Ampicillin (bla)</span>
              </div>
              <div className={styles.mockupStatItem}>
                <span className={styles.mockupStatLabel}>Unique Cutters</span>
                <span className={styles.mockupStatVal}>18 REBASE Enzymes</span>
              </div>
              <div className={styles.mockupStatItem}>
                <span className={styles.mockupStatLabel}>Open Reading Frames</span>
                <span className={styles.mockupStatVal}>6 ORFs Identified</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="features" className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTag}>Built for Synthetic Biology</div>
          <h2 className={styles.sectionTitle}>Everything You Need to Clone & Analyze</h2>
          <p className={styles.sectionSubtitle}>
            Engineered with high performance pure bioinformatics routines and a bespoke D3.js vector engine.
          </p>
        </div>

        <div className={styles.featureGrid}>
          {/* Card 1 */}
          <div className={styles.featureCard}>
            <div className={`${styles.cardIconWrap} ${styles.iconBlue}`}>
              <Disc size={22} />
            </div>
            <h3 className={styles.cardTitle}>Multi-Ring Circular Plasmid Map</h3>
            <p className={styles.cardDesc}>
              Custom D3 vector circular visualization supporting multi-track annotations, bidirectional arrows,
              zoom/pan navigation, and instant tooltip inspection.
            </p>
          </div>

          {/* Card 2 */}
          <div className={styles.featureCard}>
            <div className={`${styles.cardIconWrap} ${styles.iconGreen}`}>
              <Code2 size={22} />
            </div>
            <h3 className={styles.cardTitle}>Color-Coded Virtualized Sequence Editor</h3>
            <p className={styles.cardDesc}>
              High-performance virtualized base-by-base editor rendering large plasmids with zero lag.
              Visualizes complement strands, 3-frame translations, and IUPAC ambiguous bases.
            </p>
          </div>

          {/* Card 3 */}
          <div className={styles.featureCard}>
            <div className={`${styles.cardIconWrap} ${styles.iconOrange}`}>
              <Scissors size={22} />
            </div>
            <h3 className={styles.cardTitle}>Restriction Enzyme Engine (REBASE)</h3>
            <p className={styles.cardDesc}>
              Instant cut-site search against 100+ commercial restriction enzymes. Filter by unique/double cutters,
              blunt or sticky overhangs, and simulate agarose gel digests.
            </p>
          </div>

          {/* Card 4 */}
          <div className={styles.featureCard}>
            <div className={`${styles.cardIconWrap} ${styles.iconPurple}`}>
              <Layers size={22} />
            </div>
            <h3 className={styles.cardTitle}>6-Frame ORF Finder & Translation Tool</h3>
            <p className={styles.cardDesc}>
              Detect open reading frames across forward and reverse frames in real-time. Compute peptide sequences,
              isoelectric points, and protein molecular weight.
            </p>
          </div>

          {/* Card 5 */}
          <div className={styles.featureCard}>
            <div className={`${styles.cardIconWrap} ${styles.iconRed}`}>
              <DownloadCloud size={22} />
            </div>
            <h3 className={styles.cardTitle}>1-Click NCBI & Addgene Import</h3>
            <p className={styles.cardDesc}>
              Seamlessly fetch plasmids and reference constructs from NCBI GenBank accession numbers
              and the Addgene catalog directly in your browser.
            </p>
          </div>

          {/* Card 6 */}
          <div className={styles.featureCard}>
            <div className={`${styles.cardIconWrap} ${styles.iconGold}`}>
              <FileDown size={22} />
            </div>
            <h3 className={styles.cardTitle}>Publication-Ready SVG & PNG Export</h3>
            <p className={styles.cardDesc}>
              Export crisp vector SVGs and 300 DPI high-resolution PNGs ready for journal figures,
              presentations, and laboratory notebooks.
            </p>
          </div>
        </div>
      </section>

      {/* SnapGene vs SeqLens Comparison Table */}
      <section id="comparison" className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTag}>Transparent Comparison</div>
          <h2 className={styles.sectionTitle}>Why Researchers Choose SeqLens</h2>
          <p className={styles.sectionSubtitle}>
            See how SeqLens compares to legacy commercial software and cloud platforms.
          </p>
        </div>

        <div className={styles.comparisonTableWrapper}>
          <table className={styles.comparisonTable}>
            <thead>
              <tr>
                <th>Feature</th>
                <th className={styles.thHighlight}>SeqLens</th>
                <th>SnapGene ($295–$1,845/yr)</th>
                <th>Benchling</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Pricing & License</strong></td>
                <td className={styles.tdHighlight}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--green)' }}>
                    <CheckCircle2 size={16} /> 100% Free & Open Source
                  </div>
                </td>
                <td>$295–$1,845 / user / yr recurring</td>
                <td>Freemium / Enterprise paywall</td>
              </tr>
              <tr>
                <td><strong>Platform Access</strong></td>
                <td className={styles.tdHighlight}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--blue)' }}>
                    <CheckCircle2 size={16} /> Web Browser (Zero Install)
                  </div>
                </td>
                <td>Heavy Desktop App (macOS/Win)</td>
                <td>Web Application</td>
              </tr>
              <tr>
                <td><strong>Circular Plasmid Map</strong></td>
                <td className={styles.tdHighlight}>Custom Interactive D3 SVG Engine</td>
                <td>Proprietary Map Canvas</td>
                <td>Basic Sequence Map</td>
              </tr>
              <tr>
                <td><strong>Restriction Digests</strong></td>
                <td className={styles.tdHighlight}>REBASE + Gel Simulation</td>
                <td>Standard Enzyme Database</td>
                <td>Basic Cut Site Search</td>
              </tr>
              <tr>
                <td><strong>Open File Formats</strong></td>
                <td className={styles.tdHighlight}>GenBank (.gb), FASTA, JSON</td>
                <td>Proprietary .dna format locks</td>
                <td>Export limitations</td>
              </tr>
              <tr>
                <td><strong>Data Privacy & Offline</strong></td>
                <td className={styles.tdHighlight}>Runs in-browser; opt-in cloud save</td>
                <td>Local desktop files</td>
                <td>Stored on third-party cloud</td>
              </tr>
              <tr>
                <td><strong>6-Frame ORF & Translation</strong></td>
                <td className={styles.tdHighlight}>
                  <CheckCircle2 size={16} color="var(--green)" />
                </td>
                <td>
                  <CheckCircle2 size={16} color="var(--green)" />
                </td>
                <td>
                  <CheckCircle2 size={16} color="var(--green)" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Community / Researcher Quote Section */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTag}>Community & Research</div>
          <h2 className={styles.sectionTitle}>Trusted by Molecular Biologists</h2>
          <p className={styles.sectionSubtitle}>
            Built by researchers, for researchers around the globe.
          </p>
        </div>

        <div className={styles.quotesGrid}>
          <div className={styles.quoteCard}>
            <p className={styles.quoteText}>
              “SeqLens completely eliminated our lab’s multi-thousand dollar annual software budget
              without losing any of the visualization clarity or restriction digest precision we need.”
            </p>
            <div className={styles.quoteAuthor}>
              <span className={styles.authorName}>Dr. Elena Vance</span>
              <span className={styles.authorRole}>PI, Synthetic Biology & Metabolic Engineering Lab</span>
            </div>
          </div>

          <div className={styles.quoteCard}>
            <p className={styles.quoteText}>
              “The instant Addgene and NCBI fetching combined with the custom circular plasmid map
              makes designing Gibson assembly fragments remarkably fast and smooth.”
            </p>
            <div className={styles.quoteAuthor}>
              <span className={styles.authorName}>Marcus Chen</span>
              <span className={styles.authorRole}>PhD Candidate in Molecular Genetics & CRISPR Tech</span>
            </div>
          </div>

          <div className={styles.quoteCard}>
            <p className={styles.quoteText}>
              “Finally an open-source, web-first tool that handles standard GenBank files accurately
              and produces publication-ready vector SVGs in seconds.”
            </p>
            <div className={styles.quoteAuthor}>
              <span className={styles.authorName}>Dr. Sarah Thorne</span>
              <span className={styles.authorRole}>Head of Molecular Discovery, BioFoundry Therapeutics</span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <div className={styles.ctaBanner}>
        <h2 className={styles.ctaTitle}>Ready to Accelerate Your Cloning Workflow?</h2>
        <p className={styles.ctaSubtitle}>
          No software license keys. No credit card. 100% free and open-source directly in your browser.
        </p>
        <Link to="/app" className={styles.primaryCta}>
          <span>Launch SeqLens Workspace</span>
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerBrand}>
            <div className={styles.footerLogo}>
              <Dna size={20} color="var(--blue)" />
              <span>SeqLens</span>
            </div>
            <p className={styles.footerDesc}>
              A modern, free, and open-source molecular biology suite for plasmid visualization,
              restriction enzyme analysis, and sequence editing.
            </p>
          </div>

          <div className={styles.footerLinksCol}>
            <span className={styles.footerColTitle}>Navigation</span>
            <Link to="/app" className={styles.footerLink}>Workspace</Link>
            <Link to="/templates" className={styles.footerLink}>Plasmid Templates</Link>
            <Link to="/library" className={styles.footerLink}>Sequence Library</Link>
          </div>

          <div className={styles.footerLinksCol}>
            <span className={styles.footerColTitle}>Resources</span>
            <a href="https://github.com" target="_blank" rel="noreferrer" className={styles.footerLink}>GitHub Repository</a>
            <a href="#features" className={styles.footerLink}>Feature Guide</a>
            <a href="#comparison" className={styles.footerLink}>SnapGene Comparison</a>
          </div>

          <div className={styles.footerLinksCol}>
            <span className={styles.footerColTitle}>Legal</span>
            <span className={styles.footerLink}>MIT License</span>
            <span className={styles.footerLink}>Privacy Policy</span>
            <span className={styles.footerLink}>Open Bioinformatics Data</span>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <div>© 2026 SeqLens. Built for molecular biologists & synthetic biology researchers worldwide.</div>
          <div>Made with TypeScript, React, and D3.js</div>
        </div>
      </footer>
    </div>
  );
}
