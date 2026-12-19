/* ============================================================
   EDIT ONLY THIS FILE to change the text on the website.
   ============================================================ */
const CONFIG = {

  site: {
    title: "Viral Entry Mechanisms",
    subtitle: "Three ways a virus gets into a cell. Pick a mechanism, press play, and hover over any part to see what it is.",
    about: "This website is the digital companion to our thermocol model of viral entry mechanisms. The physical model shows the three routes side by side. This page lets you rotate the model, play each animation and study each part.",
    footer: "MS Healthcare Biotechnology, NUST. Course: [COURSE NAME]. Teacher: [TEACHER NAME]."
  },

  team: ["Habiba Noor", "[Teammate 2]", "[Teammate 3]"],

  references: [
    "ViralZone, SIB Swiss Institute of Bioinformatics: viralzone.expasy.org",
    "RCSB Protein Data Bank: rcsb.org",
    "[Add your textbook or paper here]"
  ],

  /* video: use ONE. file: "assets/video/explanation.mp4"  or  youtube: "VIDEO_ID" */
  video: { file: "", youtube: "" },

  /* Text shown when you hover over a part of the model */
  labels: {
    "flu.envelope": { name: "Viral envelope", text: "The lipid layer around the virus. It can fuse with the host cell membrane." },
    "flu.ha": { name: "HA proteins", text: "Hemagglutinin spikes on the envelope. They bind sialic acid receptors on the host cell." },
    "flu.receptor": { name: "Sialic acid receptors", text: "Receptors on the host cell surface that the virus attaches to." },
    "flu.membrane": { name: "Host cell membrane", text: "The viral envelope merges with this membrane, which releases the contents into the cell." },
    "flu.rna": { name: "Viral RNA", text: "The genome, released into the cytoplasm after fusion." },

    "sars.spike": { name: "Spike protein", text: "Binds to the ACE2 receptor and starts the infection." },
    "sars.virion": { name: "Virus particle", text: "The virion: an envelope carrying the spikes and enclosing the RNA genome." },
    "sars.receptor": { name: "ACE2 receptors", text: "Host surface proteins that the spike protein binds to." },
    "sars.membrane": { name: "Plasma membrane and vesicle", text: "The membrane wraps the virus and pinches off inside the cell as a vesicle (endosome)." },

    "adeno.capsid": { name: "Capsid protein", text: "The protein shell of the virus. It has no envelope and protects the genome." },
    "adeno.receptor": { name: "Cell surface receptors", text: "Receptors that the virus binds before entering." },
    "adeno.genome": { name: "Viral genome", text: "The genetic material, released into the cell after the capsid opens." },
    "adeno.membrane": { name: "Host cell membrane", text: "The capsid passes through this membrane into the cytoplasm." }
  },

  /* s = how far the animation is at that stage (0 to 1). Keep the s values. */
  mechs: [
    { tab: "1. Envelope fusion", title: "1. Envelope fusion", example: "Example in this model: influenza virus",
      stages: [
        { name: "Approach", s: 0, text: "The enveloped virus reaches the surface of the host cell." },
        { name: "Attachment", s: 0.25, text: "HA proteins on the envelope bind sialic acid receptors on the host cell." },
        { name: "Fusion", s: 0.65, text: "The viral envelope merges with the cell membrane. The two lipid layers become one." },
        { name: "RNA release", s: 1, text: "The viral RNA is released into the cytoplasm." }
      ] },
    { tab: "2. Endocytosis", title: "2. Receptor-mediated endocytosis", example: "Example in this model: SARS-CoV-2",
      stages: [
        { name: "Approach", s: 0, text: "The virus particle reaches the surface of the host cell." },
        { name: "Attachment", s: 0.2, text: "Spike proteins bind to ACE2 receptors on the cell surface." },
        { name: "Membrane wrapping", s: 0.55, text: "The plasma membrane bends inward and wraps around the virus." },
        { name: "Pinching off", s: 0.76, text: "The neck of the pocket narrows and the membrane pinches shut." },
        { name: "Inside the vesicle", s: 1, text: "The virus is now inside the cell in a vesicle." }
      ] },
    { tab: "3. Direct penetration", title: "3. Direct penetration", example: "Example in this model: adenovirus",
      stages: [
        { name: "Approach", s: 0, text: "The non-enveloped virus reaches the cell surface." },
        { name: "Attachment", s: 0.25, text: "The virus binds receptors on the cell surface." },
        { name: "Penetration", s: 0.6, text: "The capsid passes through the cell membrane into the cytoplasm." },
        { name: "Genome release", s: 1, text: "The capsid opens and the viral genome is released." }
      ] }
  ]
};
