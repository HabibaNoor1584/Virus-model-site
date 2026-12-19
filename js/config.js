/* ============================================================
   EDIT ONLY THIS FILE to change the text on the website.
   ============================================================ */
const CONFIG = {

  site: {
    title: "Viral Entry Mechanisms",
    subtitle: "Three ways a virus gets into a cell: HIV, SARS-CoV-2 and adenovirus. Pick a virus, press play, and hover over any part to see what it is.",
    about: "This website is the digital companion to our thermocol model of viral entry mechanisms. The physical model shows three viruses and how each one gets its genome into the host cell. This page lets you rotate the model, play each animation and study each part.",
    keyDifference: "Key difference: HIV enters through plasma membrane fusion, SARS-CoV-2 can enter through endosomal membrane fusion, whereas adenovirus escapes by disrupting the endosomal membrane.",
    footer: "MS Healthcare Biotechnology (2026), NUST. Course: Molecular Virology. Instructor: Dr. Sobia Manzoor."
  },

  team: ["Habiba Noor", "Ameena Shahab Abbasi", "Bushra Bibi"],

  references: [
     "ViralZone, SIB Swiss Institute of Bioinformatics: viralzone.expasy.org",
     "Tang T, et al. Coronavirus membrane fusion mechanism offers a potential target for antiviral development. Antiviral Research. 2020;178:104792.",
     "Wilen CB, Tilton JC, Doms RW. HIV: cell binding and entry. Cold Spring Harb Perspect Med. 2012;2(8):a006866. doi:10.1101/cshperspect.a006866",
     "Jackson CB, Farzan M, Chen B, Choe H. Mechanisms of SARS-CoV-2 entry into cells. Nat Rev Mol Cell Biol. 2022;23(1):3-20. doi:10.1038/s41580-021-00418-x",
     "Wiethoff CM, Wodrich H, Gerace L, Nemerow GR. Adenovirus protein VI mediates membrane disruption following capsid disassembly. J Virol. 2005;79(4):1992-2000."
  ],

  /* video: use ONE. file: "assets/video/explanation.mp4"  or  youtube: "VIDEO_ID" */
  video: { file: "", youtube: "" },

  /* Text shown when you hover over a part of the model */
  labels: {
    "hiv.envelope": { name: "Viral envelope", text: "The lipid layer around HIV. It fuses with the host cell membrane." },
    "hiv.spike": { name: "gp120 and gp41", text: "gp120 binds CD4 and then the co-receptor. This activates gp41, which mediates membrane fusion." },
    "hiv.cd4": { name: "CD4 receptor", text: "The main receptor on the host cell. gp120 binds to it first." },
    "hiv.coreceptor": { name: "CCR5 or CXCR4 co-receptor", text: "The second receptor that gp120 interacts with after binding CD4." },
    "hiv.membrane": { name: "Host cell membrane", text: "The viral envelope fuses with this membrane, so the capsid enters the cytoplasm." },
    "hiv.capsid": { name: "Viral capsid", text: "The protein core that enters the cytoplasm after fusion." },
    "hiv.rna": { name: "Viral RNA", text: "Released when the capsid is uncoated in the cytoplasm." },

    "sars.spike": { name: "Spike protein", text: "Binds the ACE2 receptor. Later, endosomal proteases activate it so it can drive membrane fusion." },
    "sars.virion": { name: "Virus particle", text: "An enveloped virus with spikes on its surface, carrying an RNA genome." },
    "sars.receptor": { name: "ACE2 receptors", text: "Host surface proteins that the spike protein binds." },
    "sars.membrane": { name: "Plasma membrane and endosome", text: "The membrane engulfs the virus and forms an endosome. The viral envelope later fuses with the endosomal membrane." },
    "sars.rna": { name: "Viral RNA", text: "Released into the cytoplasm after fusion with the endosomal membrane." },

    "adeno.capsid": { name: "Capsid with fibers", text: "The protein shell of adenovirus. It has no envelope. Its fibers bind the receptors." },
    "adeno.car": { name: "CAR receptor", text: "The receptor that adenovirus attaches to." },
    "adeno.integrin": { name: "Integrins", text: "The virus interacts with integrins, which triggers receptor-mediated endocytosis." },
    "adeno.membrane": { name: "Plasma membrane and endosome", text: "The virus is taken in by endocytosis. Viral protein VI then disrupts the endosomal membrane." },
    "adeno.nucleus": { name: "Nucleus", text: "The capsid travels toward the nucleus, where the viral DNA is delivered for replication." },
    "adeno.dna": { name: "Viral DNA", text: "Delivered into the nucleus, where it is replicated." }
  },

  /* s = how far the animation is at that stage (0 to 1). Keep the s values. */
  mechs: [
    { tab: "1. HIV", title: "1. HIV: envelope fusion", example: "Fusion at the plasma membrane",
      stages: [
        { name: "Approach", s: 0, text: "The HIV particle reaches the surface of the host cell." },
        { name: "Attachment", s: 0.25, text: "gp120 binds the CD4 receptor and then interacts with the CCR5 or CXCR4 co-receptor." },
        { name: "Fusion", s: 0.6, text: "This activates gp41, which mediates fusion between the viral envelope and the host cell membrane." },
        { name: "Capsid enters", s: 0.82, text: "The viral capsid enters the cytoplasm." },
        { name: "Uncoating", s: 1, text: "Uncoating releases the viral RNA." }
      ] },
    { tab: "2. SARS-CoV-2", title: "2. SARS-CoV-2: receptor-mediated endocytosis", example: "Fusion with the endosomal membrane",
      stages: [
        { name: "Approach", s: 0, text: "The virus particle reaches the surface of the host cell." },
        { name: "Attachment", s: 0.2, text: "The viral spike protein binds the ACE2 receptor on the host cell." },
        { name: "Membrane wrapping", s: 0.55, text: "The plasma membrane bends inward and wraps around the virus." },
        { name: "Pinching off", s: 0.76, text: "The virus is internalized by endocytosis. The membrane pinches shut around it." },
        { name: "Inside the endosome", s: 0.88, text: "The virus is inside an endosome. Endosomal proteases activate the spike protein." },
        { name: "Fusion and RNA release", s: 1, text: "The viral envelope fuses with the endosomal membrane, and the viral RNA is released into the cytoplasm." }
      ] },
    { tab: "3. Adenovirus", title: "3. Adenovirus: endocytosis and endosomal escape", example: "Escape by disrupting the endosomal membrane",
      stages: [
        { name: "Approach", s: 0, text: "The non-enveloped adenovirus reaches the cell surface." },
        { name: "Attachment", s: 0.15, text: "Adenovirus attaches to CAR receptors and interacts with integrins." },
        { name: "Endocytosis", s: 0.55, text: "This triggers receptor-mediated endocytosis, and the virus is taken into an endosome." },
        { name: "Endosomal escape", s: 0.82, text: "Inside the endosome, viral protein VI disrupts the endosomal membrane, allowing the capsid to escape into the cytoplasm." },
        { name: "Travel to the nucleus", s: 1, text: "The capsid travels toward the nucleus, where the viral DNA is delivered for replication." }
      ] }
  ]
};
