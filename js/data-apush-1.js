/* AP U.S. History — Periods 1–3 (1491–1800) */
window.APUSH_UNITS = window.APUSH_UNITS || [
  { key: "p1", name: "Contact & the Americas", era: "1491–1607" },
  { key: "p2", name: "Colonial America", era: "1607–1754" },
  { key: "p3", name: "Revolution & Founding", era: "1754–1800" },
  { key: "p4", name: "Expansion & Reform", era: "1800–1848" },
  { key: "p5", name: "Civil War & Reconstruction", era: "1844–1877" },
  { key: "p6", name: "Gilded Age & the West", era: "1865–1898" },
  { key: "p7", name: "Empire, Depression, War", era: "1890–1945" },
  { key: "p8", name: "Cold War & Civil Rights", era: "1945–1980" },
  { key: "p9", name: "Modern America", era: "1980–present" },
];

window.APUSH_Q = (window.APUSH_Q || []).concat([
  {
    id: "ap1-01", u: "p1",
    s: "Which development most directly enabled the rapid growth of sedentary, agricultural societies in Mesoamerica before 1492?",
    o: ["The domestication of horses for plowing", "The cultivation of maize and its spread northward",
        "The adoption of iron tools from Polynesian traders", "The introduction of wheat from Europe"],
    a: 1,
    why: "Maize was domesticated in Mesoamerica and spread through trade networks into the Southwest and Mississippi Valley, supporting larger settled populations. Horses and wheat arrived with Europeans; iron tools were not a pre-contact American technology.",
    tags: ["Columbian exchange", "agriculture"]
  },
  {
    id: "ap1-02", u: "p1",
    s: "The encomienda system in Spanish America was primarily designed to",
    o: ["Grant Indigenous communities legal title to their land",
        "Compel Indigenous labor in exchange for protection and Christian instruction",
        "Create elected councils that shared power with colonial governors",
        "Replace Indigenous labor with enslaved Africans on sugar plantations"],
    a: 1,
    why: "The encomienda granted Spaniards the right to extract labor and tribute from Indigenous people, nominally in return for protection and conversion. In practice it functioned as forced labor and helped justify harsh colonial control.",
    tags: ["Spanish colonization", "labor systems"]
  },
  {
    id: "ap1-03", u: "p1",
    s: "Which statement best describes the demographic consequence of the Columbian Exchange for Indigenous peoples of the Americas?",
    o: ["Population rose steadily because of new protein sources",
        "Population collapsed, largely because of Eurasian infectious diseases",
        "Population stayed stable because Indigenous groups avoided trade with Europeans",
        "Population declined only in coastal areas that Europeans settled"],
    a: 1,
    why: "Smallpox, measles, and influenza were catastrophic because Indigenous populations had no acquired immunity; disease traveled far ahead of European settlement and killed a large share of the population.",
    tags: ["Columbian exchange", "disease"]
  },
  {
    id: "ap1-04", u: "p2",
    s: "The Pueblo Revolt of 1680 is best understood as",
    o: ["A French-backed uprising against English fur traders",
        "A successful Indigenous rebellion that expelled Spanish colonists from New Mexico for over a decade",
        "A colonial protest against the Navigation Acts",
        "A failed attempt by Pueblo peoples to ally with the Apache against the Comanche"],
    a: 1,
    why: "Led partly by Popé, Pueblo peoples revolted against forced labor, tribute, and suppression of religious practice, driving the Spanish out until the 1690s reconquest. It is one of the most successful anti-colonial uprisings in North America.",
    tags: ["resistance", "Spanish colonization"]
  },
  {
    id: "ap1-05", u: "p1",
    s: "Which best characterizes the political organization of the Iroquois Confederacy before European contact?",
    o: ["A centralized empire ruled by a single hereditary monarch",
        "A loose alliance of five (later six) nations governed through councils and consensus",
        "A theocratic state in which priests controlled all land",
        "A coastal confederation organized mainly around maritime trade"],
    a: 1,
    why: "The Haudenosaunee confederacy linked nations through the Great Law of Peace, with decision-making by council and consensus rather than a single ruler. It later became a significant diplomatic force in colonial warfare.",
    tags: ["Native societies", "governance"]
  },
  {
    id: "ap1-06", u: "p1",
    s: "Bartolomé de Las Casas is historically significant mainly because he",
    o: ["Argued that Indigenous peoples were rational subjects entitled to protection",
        "Introduced enslaved Africans to the Caribbean",
        "Led the Spanish conquest of the Aztec Empire",
        "Established the first mission system in California"],
    a: 0,
    why: "A former encomendero turned Dominican friar, Las Casas documented Spanish abuses and debated for Indigenous rights at Valladolid. His advocacy helped prompt the New Laws, though colonial exploitation continued.",
    tags: ["Spanish colonization", "reform"]
  },
  {
    id: "ap1-07", u: "p1",
    s: "The Treaty of Tordesillas (1494) mattered most because it",
    o: ["Ended the Hundred Years' War between England and France",
        "Divided newly claimed overseas territory between Spain and Portugal",
        "Established free trade among European powers in the Atlantic",
        "Recognized Indigenous sovereignty over the Amazon basin"],
    a: 1,
    why: "Mediated by the pope, the treaty drew a line dividing Spanish and Portuguese claims, shaping why Brazil became Portuguese-speaking while most of the Americas fell under Spanish claims.",
    tags: ["empire", "treaties"]
  },
  {
    id: "ap1-08", u: "p1",
    s: "Which pre-contact North American society is best described as building large earthen mounds and sustaining a dense population around a major river system?",
    o: ["The Pueblo of the Southwest", "The Mississippian culture at Cahokia",
        "The Inuit of the Arctic", "The Great Basin Shoshone"],
    a: 1,
    why: "Cahokia, near modern St. Louis, was the largest Mississippian settlement, with plazas, mounds, and a population in the tens of thousands sustained by maize agriculture and trade.",
    tags: ["Native societies", "Mississippian"]
  },
  {
    id: "ap1-09", u: "p1",
    s: "The introduction of the horse to the Great Plains after Spanish contact most directly caused",
    o: ["The collapse of bison herds within a single generation",
        "Wider bison hunting ranges and greater mobility for Plains peoples",
        "The end of trade between Plains and Pueblo communities",
        "A shift from hunting to settled maize farming across the Plains"],
    a: 1,
    why: "Horses, many of them escaped Spanish animals, transformed Plains economies: bands could hunt more efficiently, travel farther, and project power, which reshaped trade and warfare.",
    tags: ["Columbian exchange", "Native societies"]
  },
  {
    id: "ap1-10", u: "p1",
    s: "Which best explains why Spanish colonization in the Americas relied more heavily on Indigenous labor than English colonization in its first decades?",
    o: ["Spain had a smaller population of potential emigrants and sought extractive wealth quickly",
        "Indigenous peoples in Mexico were legally guaranteed wages by the crown",
        "English colonists arrived with more enslaved Africans than the Spanish did",
        "Spanish colonies prohibited the importation of enslaved Africans"],
    a: 0,
    why: "Spanish colonies were organized around extracting precious metals and agricultural tribute, using existing dense Indigenous populations through encomienda and repartimiento. English settlement was more family-based and land-oriented early on.",
    tags: ["labor systems", "comparison"]
  },

  {
    id: "ap2-01", u: "p2",
    s: "The survival of Jamestown after 1607 was most directly secured by",
    o: ["The discovery of gold in the Virginia interior", "The cultivation of tobacco as a cash crop",
        "A treaty of alliance with the Powhatan Confederacy that lasted permanently", "The arrival of enslaved Africans in 1619"],
    a: 1,
    why: "John Rolfe's tobacco cultivation created a profitable export and attracted investment and labor. The early colony suffered severe mortality; tobacco, not gold, made Virginia viable.",
    tags: ["Chesapeake", "tobacco"]
  },
  {
    id: "ap2-02", u: "p2",
    s: "Bacon's Rebellion (1676) is significant in the history of race and labor because it",
    o: ["Ended indentured servitude immediately throughout the Chesapeake",
        "Exposed tensions between wealthy planters and landless former servants, encouraging a shift toward enslaved African labor",
        "Established the first legal code defining slavery in New England",
        "Led to the creation of the House of Burgesses"],
    a: 1,
    why: "Nathaniel Bacon's coalition of small farmers, servants, and some enslaved people attacked both Indigenous peoples and the governor's allies. Planters afterward increasingly preferred enslaved Africans, whose status was hereditary and who could not claim the rights of English servants.",
    tags: ["Bacon's Rebellion", "race and labor"]
  },
  {
    id: "ap2-03", u: "p2",
    s: "The Mayflower Compact (1620) is best described as",
    o: ["A royal charter granting the Pilgrims permanent self-government",
        "An agreement among settlers to form a civil body politic and make laws by consent",
        "A treaty between the Pilgrims and the Wampanoag establishing land boundaries",
        "A document abolishing religious dissent in Plymouth"],
    a: 1,
    why: "Because the settlers landed outside their patent, they agreed to govern themselves collectively. It became a frequently cited precedent for consensual self-government in English America.",
    tags: ["Plymouth", "self-government"]
  },
  {
    id: "ap2-04", u: "p2",
    s: "John Winthrop's 'city upon a hill' imagery expressed the Puritans' hope that",
    o: ["Massachusetts would become a haven of religious toleration for all faiths",
        "Their community would serve as a model of godly order visible to the world",
        "The colony would separate church and state completely",
        "New England would surpass Virginia in tobacco exports"],
    a: 1,
    why: "Winthrop's 1630 sermon framed Massachusetts Bay as a covenant community whose conduct would be observed and judged. Puritan leaders enforced religious conformity rather than toleration.",
    tags: ["Puritanism", "Massachusetts Bay"]
  },
  {
    id: "ap2-05", u: "p2",
    s: "Anne Hutchinson's banishment from Massachusetts Bay best illustrates",
    o: ["The colony's commitment to freedom of conscience",
        "The limits of Puritan tolerance for religious dissent, especially from women",
        "Conflict between colonial legislatures and royal governors",
        "The influence of Quaker missionaries in New England"],
    a: 1,
    why: "Hutchinson challenged ministerial authority and gender norms by teaching and by claiming direct revelation. She was tried, convicted of heresy, and exiled, eventually to Rhode Island and then New Netherland.",
    tags: ["Puritanism", "dissent"]
  },
  {
    id: "ap2-06", u: "p2",
    s: "King Philip's War (1675–1676) resulted most directly in",
    o: ["A lasting alliance between New England colonies and the Wampanoag",
        "The near-destruction of Indigenous power in southern New England and intensified English expansion",
        "The French seizure of New England coastal towns",
        "The end of the fur trade in the Northeast"],
    a: 1,
    why: "Metacom's coalition fought English expansion but was defeated after devastating casualties on both sides. The war broke the power of southern New England nations and accelerated English settlement.",
    tags: ["colonial warfare", "Native resistance"]
  },
  {
    id: "ap2-07", u: "p2",
    s: "The Middle Passage refers to",
    o: ["The route of Spanish silver from Mexico to Manila",
        "The forced Atlantic crossing of enslaved Africans to the Americas",
        "The overland trade route linking the Great Lakes to the Mississippi",
        "The migration of Puritans from England to the Caribbean"],
    a: 1,
    why: "The Middle Passage was the middle leg of the triangular trade, characterized by horrific crowding and mortality. It supplied the labor force for plantation economies across the Americas.",
    tags: ["slavery", "Atlantic trade"]
  },
  {
    id: "ap2-08", u: "p2",
    s: "Which best explains why New England towns developed more slowly than the Chesapeake as plantation societies?",
    o: ["New England's rocky soil and shorter growing season discouraged staple-crop agriculture",
        "New England lacked access to the Atlantic for trade",
        "The crown banned enslaved labor north of Maryland",
        "New England's population was overwhelmingly enslaved"],
    a: 0,
    why: "New England's climate and soil favored mixed family farming rather than tobacco or rice. That produced smaller landholdings, longer life expectancy, and more balanced gender ratios than the Chesapeake.",
    tags: ["regional comparison", "economy"]
  },
  {
    id: "ap2-09", u: "p2",
    s: "The Halfway Covenant (1662) was adopted in response to",
    o: ["Declining church membership as the second generation failed to report conversion experiences",
        "Pressure from the English crown to admit Anglicans",
        "A wave of Quaker immigration into Massachusetts",
        "The end of the Puritan migration during the English Civil War"],
    a: 0,
    why: "Puritan churches required a public relation of conversion for full membership. As fewer second-generation colonists could claim one, the Halfway Covenant allowed partial membership and baptism of their children, loosening the original standard.",
    tags: ["Puritanism", "religion"]
  },
  {
    id: "ap2-10", u: "p2",
    s: "The Stono Rebellion (1739) in South Carolina demonstrates that",
    o: ["Enslaved people rarely resisted their condition",
        "Enslaved Africans sometimes organized armed resistance, prompting harsher slave codes",
        "Colonial assemblies were eager to emancipate enslaved people",
        "Indigenous and African laborers never cooperated"],
    a: 1,
    why: "Enslaved people near the Stono River rose up, killed whites, and marched toward Spanish Florida before being suppressed. The response included the Negro Act of 1740, tightening controls on movement, assembly, and education.",
    tags: ["resistance", "slavery"]
  },
  {
    id: "ap2-11", u: "p2",
    s: "The Great Awakening of the 1730s–1740s most directly contributed to",
    o: ["The decline of print culture in the colonies",
        "Religious revivals that crossed colonial boundaries and encouraged ordinary people to question established authority",
        "The establishment of the Church of England as the sole colonial religion",
        "A decline in missionary activity among Indigenous peoples"],
    a: 1,
    why: "Revivals led by figures like Jonathan Edwards and George Whitefield emphasized emotional conversion and reached women, African Americans, and the poor. The movement fragmented denominations and fostered a shared intercolonial public sphere.",
    tags: ["Great Awakening", "religion"]
  },
  {
    id: "ap2-12", u: "p2",
    s: "The Albany Plan of Union (1754) proposed",
    o: ["A unified colonial government for defense and Indian affairs, which the colonies rejected",
        "The immediate independence of the thirteen colonies",
        "A ban on westward settlement beyond the Appalachians",
        "A military alliance between Britain and France"],
    a: 0,
    why: "Benjamin Franklin's plan would have created a colonial grand council and a crown-appointed president-general for defense. Colonial assemblies feared losing autonomy, and the crown disliked the idea, so it failed.",
    tags: ["Albany Plan", "unity"]
  },
  {
    id: "ap2-13", u: "p2",
    s: "Mercantilism as applied to the British colonies held that",
    o: ["Colonies should develop manufacturing to compete with Britain",
        "Colonies should supply raw materials and buy British manufactured goods to enrich the mother country",
        "Trade should be free of all government regulation",
        "Colonial economies should be diversified to reduce dependence on Britain"],
    a: 1,
    why: "Mercantilist doctrine treated colonies as sources of raw materials and markets. The Navigation Acts enforced this by restricting colonial trade to English ships and ports, though enforcement was lax during salutary neglect.",
    tags: ["mercantilism", "Navigation Acts"]
  },
  {
    id: "ap2-14", u: "p2",
    s: "Which colonial region was most characterized by religiously motivated, family-based settlement with relatively equal land distribution?",
    o: ["The Chesapeake", "New England", "The Carolina backcountry", "The West Indies"],
    a: 1,
    why: "New England towns were settled by families, often as congregations, with town meetings and clustered farms. The Chesapeake and Caribbean developed export agriculture, high mortality, and extreme inequality.",
    tags: ["New England", "regional comparison"]
  },

  {
    id: "ap3-01", u: "p3",
    s: "The Proclamation of 1763 angered many colonists primarily because it",
    o: ["Raised taxes on imported tea", "Restricted westward settlement beyond the Appalachian Mountains",
        "Dissolved colonial assemblies", "Required colonists to house British soldiers"],
    a: 1,
    why: "Issued after Pontiac's War, the Proclamation sought to stabilize relations with Indigenous nations by barring settlement west of the Appalachians. Colonists, especially land speculators and settlers, saw it as an arbitrary limit on expansion.",
    tags: ["Proclamation of 1763", "empire"]
  },
  {
    id: "ap3-02", u: "p3",
    s: "The Stamp Act (1765) provoked widespread colonial resistance because it",
    o: ["Taxed internal transactions directly and affected influential colonists such as printers and lawyers",
        "Banned colonial trade with the West Indies",
        "Required colonists to convert to Anglicanism",
        "Closed the port of Boston"],
    a: 0,
    why: "The Stamp Act was the first direct internal tax on the colonies, touching newspapers, legal documents, and licenses. It mobilized printers, lawyers, and merchants and gave rise to the Stamp Act Congress and the Sons of Liberty.",
    tags: ["Stamp Act", "resistance"]
  },
  {
    id: "ap3-03", u: "p3",
    s: "The Boston Massacre (1770) became powerful patriot propaganda because",
    o: ["It showed British soldiers firing on unarmed civilians, and Paul Revere's engraving spread the image widely",
        "It resulted in the execution of the soldiers without trial",
        "It was the first battle of the Revolutionary War",
        "It forced Parliament to repeal the Tea Act"],
    a: 0,
    why: "Crowd confrontations with British troops ended in five deaths, including Crispus Attucks. Paul Revere's widely circulated engraving framed the event as a massacre, fueling anti-British sentiment.",
    tags: ["Boston Massacre", "propaganda"]
  },
  {
    id: "ap3-04", u: "p3",
    s: "Thomas Paine's Common Sense (1776) was influential mainly because it",
    o: ["Proposed a detailed constitution for the new nation",
        "Argued in plain language for independence and against monarchy",
        "Defended the British constitution as the best safeguard of liberty",
        "Called for the immediate abolition of slavery"],
    a: 1,
    why: "Common Sense attacked hereditary monarchy and made the case for independence accessible to ordinary readers, shifting public opinion in the critical months before the Declaration.",
    tags: ["independence", "pamphlets"]
  },
  {
    id: "ap3-05", u: "p3",
    s: "Which battle is generally considered the turning point of the Revolutionary War because it brought France into the conflict?",
    o: ["Bunker Hill", "Saratoga", "Yorktown", "Trenton"],
    a: 1,
    why: "The American victory at Saratoga in 1777 convinced France to recognize the United States and enter the war, providing crucial military and financial support.",
    tags: ["Revolutionary War", "Saratoga"]
  },
  {
    id: "ap3-06", u: "p3",
    s: "The Articles of Confederation proved inadequate partly because",
    o: ["They gave the national government no power to tax or regulate interstate commerce",
        "They created an overly powerful presidency",
        "They abolished state governments",
        "They required a standing national army"],
    a: 0,
    why: "The Articles created a confederation of sovereign states with a one-house Congress lacking independent revenue or commercial power. Amending them required unanimity, making reform nearly impossible.",
    tags: ["Articles of Confederation", "government"]
  },
  {
    id: "ap3-07", u: "p3",
    s: "Shays' Rebellion (1786–1787) mattered most because it",
    o: ["Convinced many elites that the Articles of Confederation could not maintain order",
        "Overthrew the government of Massachusetts",
        "Led directly to the Bill of Rights",
        "Was suppressed by the new federal Constitution"],
    a: 0,
    why: "Massachusetts farmers blocked courts to stop foreclosures and were put down by a privately funded militia. The episode alarmed nationalists and helped prompt the Annapolis Convention and then the Philadelphia Convention.",
    tags: ["Shays' Rebellion", "Constitution"]
  },
  {
    id: "ap3-08", u: "p3",
    s: "The Three-Fifths Compromise settled a dispute over",
    o: ["How enslaved people would be counted for representation and taxation",
        "How many states could join the Union",
        "Whether the Senate would be elected directly",
        "The length of the president's term"],
    a: 0,
    why: "Southern delegates wanted enslaved people counted fully for seats in the House; northern delegates objected. The compromise counted three-fifths of the enslaved population for both representation and direct taxation.",
    tags: ["Constitution", "slavery"]
  },
  {
    id: "ap3-09", u: "p3",
    s: "Federalist No. 10, written by James Madison, argued that",
    o: ["A large republic would control factions better than a small one",
        "The Bill of Rights was unnecessary",
        "States should retain sovereignty over the national government",
        "Direct democracy was the best form of government"],
    a: 0,
    why: "Madison contended that extending the republic over a large territory would multiply interests and make it harder for any single faction to dominate, protecting minority rights and stability.",
    tags: ["Federalist Papers", "factions"]
  },
  {
    id: "ap3-10", u: "p3",
    s: "Alexander Hamilton's financial program included all of the following EXCEPT",
    o: ["Federal assumption of state war debts", "A national bank",
        "An excise tax on whiskey", "A constitutional amendment abolishing slavery"],
    a: 3,
    why: "Hamilton proposed funding the debt, assumption of state debts, a national bank, and excise taxes. He did not propose abolition; slavery was not part of his program.",
    tags: ["Hamilton", "financial plan"]
  },
  {
    id: "ap3-11", u: "p3",
    s: "Washington's Farewell Address warned against",
    o: ["Sectional political parties and permanent foreign alliances",
        "Westward expansion and agricultural development",
        "The establishment of a national bank",
        "Ratification of the Bill of Rights"],
    a: 0,
    why: "Washington cautioned against the divisive effects of party faction and entanglement in European conflicts, while urging commercial rather than political ties abroad.",
    tags: ["Washington", "foreign policy"]
  },
  {
    id: "ap3-12", u: "p3",
    s: "The Alien and Sedition Acts (1798) were controversial because they",
    o: ["Allowed the government to deport 'dangerous' aliens and punish criticism of the government",
        "Required all immigrants to become citizens within one year",
        "Outlawed the Democratic-Republican Party",
        "Banned trade with France"],
    a: 0,
    why: "Passed during the Quasi-War with France, the laws raised residency requirements, permitted deportation, and criminalized false or malicious criticism of the government. They prompted the Virginia and Kentucky Resolutions.",
    tags: ["Alien and Sedition Acts", "civil liberties"]
  },
  {
    id: "ap3-13", u: "p3",
    s: "The Virginia and Kentucky Resolutions advanced the argument that",
    o: ["States could declare federal laws unconstitutional",
        "The federal judiciary had final authority over all constitutional questions",
        "The Alien and Sedition Acts were necessary for national security",
        "Congress could regulate speech during wartime"],
    a: 0,
    why: "Drafted by Madison and Jefferson, the resolutions asserted that states had the power to judge the constitutionality of federal laws, a compact theory later invoked by nullifiers.",
    tags: ["states' rights", "resistance"]
  },
  {
    id: "ap3-14", u: "p3",
    s: "The Northwest Ordinance of 1787 was significant because it",
    o: ["Established a framework for territorial government and eventual statehood and banned slavery in the territory",
        "Authorized the Louisiana Purchase",
        "Created the first national bank",
        "Settled the boundary between the United States and Spain"],
    a: 0,
    why: "The ordinance created a path from territory to equal statehood, guaranteed civil liberties, and prohibited slavery north of the Ohio River, shaping the free/slave geography of the early republic.",
    tags: ["Northwest Ordinance", "expansion"]
  },
  {
    id: "ap3-15", u: "p3",
    s: "The election of 1800 is often called the 'Revolution of 1800' because",
    o: ["It marked the first peaceful transfer of power between rival political parties",
        "It doubled the size of the United States",
        "It ended the Constitution of 1787",
        "It abolished the Electoral College"],
    a: 0,
    why: "Jefferson's victory over Adams transferred control from Federalists to Democratic-Republicans without violence, establishing the precedent of orderly partisan turnover.",
    tags: ["election of 1800", "parties"]
  },
  {
    id: "ap3-16", u: "p3",
    s: "Which of the following best describes the position of the Anti-Federalists during ratification?",
    o: ["They supported a strong presidency and a national bank",
        "They feared a distant national government would threaten liberty and demanded a bill of rights",
        "They wanted to abolish state governments entirely",
        "They favored immediate emancipation of enslaved people"],
    a: 1,
    why: "Anti-Federalists such as Patrick Henry and George Mason argued that the Constitution concentrated power and lacked explicit protections for individual rights, a demand that produced the Bill of Rights.",
    tags: ["ratification", "Anti-Federalists"]
  }
]);
