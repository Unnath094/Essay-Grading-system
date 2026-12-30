/* ============================================================
   RUBRIC & SAMPLE ESSAY DATASET
   ============================================================ */

const RUBRIC_CRITERIA = [
  {
    key: 'thesis',
    weight: 25,
    title: 'Thesis & argument',
    description:
      'Clear central claim, well-defined scope, original perspective. The thesis is specific, arguable, and consistently supported throughout.'
  },
  {
    key: 'evidence',
    weight: 25,
    title: 'Evidence & support',
    description:
      'Relevant examples, facts, or reasoning used to substantiate claims. Evidence is credible, well-integrated, and properly contextualized.'
  },
  {
    key: 'org',
    weight: 25,
    title: 'Organization & flow',
    description:
      'Logical structure with clear intro, body, and conclusion. Transitions connect ideas smoothly; paragraphs have clear topic sentences.'
  },
  {
    key: 'lang',
    weight: 25,
    title: 'Language & style',
    description:
      'Precise word choice, varied sentence structure, appropriate academic register. Minimal grammar/spelling errors; voice is consistent.'
  }
];

const ESSAYS = [
  {
    id: 1,
    quality: 'excellent',
    title: 'Essay 1',
    text: `The proliferation of social media platforms has fundamentally altered how societies form collective memory and shared identity. Unlike traditional media, which transmitted a singular authoritative narrative, platforms such as Twitter and Instagram enable millions of simultaneous, competing accounts of events—creating what scholars term "networked memory." This essay argues that while networked memory democratizes historical interpretation, it simultaneously renders shared cultural understanding more fragile and contested than at any previous moment in modern history.

The democratization of memory production carries undeniable benefits. Marginalized communities—Black Americans documenting police violence via cell phone video, Uyghurs recording cultural erasure—can now bypass institutional gatekeepers who historically distorted or omitted their experiences. Historian Alondra Nelson's work on the intersection of social media and genealogical research demonstrates that networked tools allow communities to reclaim and reconstruct suppressed histories with unprecedented granularity.

Yet democratization comes with steep costs. When every participant curates a personal archive filtered by algorithmic feedback loops, the commons of shared fact erodes. Research by Vosoughi et al. in Science (2018) showed that false news propagates six times faster than accurate information on Twitter, suggesting that networked memory is not merely pluralistic but actively prone to contamination. The January 6th insurrection was partly fueled by competing memory-ecosystems in which participants inhabited entirely different evidentiary universes.

The paradox of networked memory thus lies in its simultaneous gift and curse: it opens historical storytelling to previously excluded voices while making consensus—the foundation of civic life—structurally harder to achieve. Societies must therefore invest in media literacy infrastructure not as a corrective to technology but as an essential complement to it.`,
    humanScores: { thesis: 24, evidence: 23, org: 23, lang: 24 }
  },
  {
    id: 2,
    quality: 'excellent',
    title: 'Essay 2',
    text: `Antibiotic resistance represents the most consequential public health emergency of the twenty-first century—one that is simultaneously biological, economic, and political in character. The World Health Organization projects that drug-resistant infections, responsible for roughly 700,000 deaths annually today, could claim ten million lives per year by 2050 if trajectories remain unchanged. This essay contends that addressing antibiotic resistance requires not merely scientific innovation but a restructuring of the economic incentives that have systematically disincentivized pharmaceutical research into novel antimicrobials.

The core market failure is structural. Antibiotics are prescribed for days or weeks, unlike chronic-disease drugs used for decades; ideal public health practice involves minimizing their use to preserve efficacy, which further depresses revenue. A new antibiotic costs roughly one billion dollars to develop and may earn only fifty million annually—compared to cardiovascular drugs earning several hundred million. Rational profit-seeking firms consequently deprioritize antimicrobials, leaving a lethal innovation gap.

Several intervention models have gained traction. The UK's "subscription model," piloted by NHS England in 2022, pays pharmaceutical companies a fixed annual fee regardless of volume sold, decoupling revenue from overuse. The PASTEUR Act, proposed in the U.S. Congress, applies similar logic at national scale. Push incentives—public funding for early-stage research through institutions like BARDA—complement pull incentives by derisking discovery before commercial prospects are clear.

Neither mechanism alone is sufficient. A global framework modeled on the Pandemic Fund must coordinate subscription payments across wealthy nations to generate sufficient revenue to attract investment, while simultaneously requiring stewardship conditions that prevent the volume-maximization practices that accelerated resistance in the first place. Science and economics must advance together, or neither will succeed.`,
    humanScores: { thesis: 25, evidence: 24, org: 24, lang: 23 }
  },
  {
    id: 3,
    quality: 'good',
    title: 'Essay 3',
    text: `Remote work has become much more common since the pandemic, and many companies are now debating whether to bring workers back to the office or let them continue working from home. There are good reasons on both sides of this debate, but overall the evidence suggests that hybrid arrangements are probably the best approach for most organizations.

On the one hand, in-person work has real advantages. Spontaneous collaboration—the kind that happens when people run into each other in hallways—can spark creativity in ways that Zoom calls simply cannot replicate. New employees in particular seem to benefit from physical proximity to mentors and colleagues, picking up organizational culture and tacit knowledge more naturally in person. Microsoft's research on its own workforce found that remote work caused collaboration networks to become more siloed.

On the other hand, remote work has produced measurable productivity gains for many workers, particularly those doing focused individual tasks. A Stanford study by Nicholas Bloom found that call center workers allowed to work from home were 13 percent more productive than their in-office counterparts. Flexibility also significantly expands the talent pool available to employers, allowing companies to hire from anywhere rather than just within commuting distance of headquarters.

Given these mixed results, a hybrid model—perhaps two or three days in office per week—seems to offer the best of both worlds. Employees get the focused time and autonomy of remote work while retaining enough in-person contact to maintain relationships and culture. Several large companies including Google and Apple have adopted variations of this approach. The key is that policies should be tailored to role type rather than applied uniformly.`,
    humanScores: { thesis: 18, evidence: 19, org: 20, lang: 18 }
  },
  {
    id: 4,
    quality: 'good',
    title: 'Essay 4',
    text: `Fast fashion has transformed clothing from a durable good into a disposable commodity, and the environmental consequences are severe. The industry produces approximately 10 percent of global carbon emissions and is the second-largest consumer of the world's water supply. Yet despite growing awareness of these facts, consumption continues to accelerate. Understanding why behavioral change has not followed awareness is essential to developing effective policy responses.

Psychological research points to the "value-action gap"—the well-documented phenomenon in which people's stated environmental values fail to translate into consistent purchasing decisions. Price signals, social norms, and cognitive distance all work against sustainable choices. A sustainably-made shirt costing eighty dollars is harder to choose than a fast fashion alternative at twelve dollars, especially when the environmental damage is dispersed globally and temporally remote.

Policy interventions therefore cannot rely on consumer education alone. Extended producer responsibility schemes, which require manufacturers to finance end-of-life collection and recycling, have shown promise in the EU. France's anti-waste law prohibits the destruction of unsold goods, forcing brands to donate or recycle excess inventory. A modest tax on fast fashion items, similar to the plastic bag charges that dramatically reduced single-use plastic consumption in the UK, could shift price signals meaningfully without banning consumer choice.

The fashion industry will not decarbonize through goodwill alone. Structural reform of incentives—through regulation, taxation, and standards—is the necessary complement to the cultural shifts that sustainability advocates rightly champion. Both levers must be pulled together.`,
    humanScores: { thesis: 20, evidence: 21, org: 21, lang: 20 }
  },
  {
    id: 5,
    quality: 'average',
    title: 'Essay 5',
    text: `Technology is changing education in many ways. Students today have access to the internet, online courses, and many educational apps that can help them learn. Some people think this is a good thing, while others worry about too much screen time and distraction. In this essay, I will discuss both sides and then share my opinion.

First, technology has a lot of benefits for education. Students can look things up instantly on Google instead of having to go to the library. There are many free resources online like Khan Academy that can help students who need extra help in subjects like math. Also, during the pandemic, technology allowed school to continue through platforms like Zoom when students couldn't go in person.

However, technology also has some problems. Many students get distracted by social media and games instead of doing schoolwork. Studies have shown that multitasking while studying reduces learning. Also, not every student has a good computer or internet connection at home, which creates an unfair advantage.

In my opinion, technology is mostly good for education when it is used correctly. Teachers need to set clear guidelines about when and how students can use devices. Schools should also make sure that all students have access to technology so that no one is left behind. Overall, technology is a helpful tool but needs to be managed carefully to get the most benefit.`,
    humanScores: { thesis: 12, evidence: 13, org: 14, lang: 13 }
  },
  {
    id: 6,
    quality: 'average',
    title: 'Essay 6',
    text: `Zoos are a complicated topic because they keep animals in cages but also do a lot of good things for conservation. Many people love going to zoos but animal rights activists say it is wrong to keep wild animals in captivity. This essay will look at the pros and cons of zoos.

Zoos help with conservation in important ways. Many zoos have breeding programs for endangered species like pandas and California condors. The California condor was nearly extinct with only 27 birds left in the wild in 1987, but zoo breeding programs helped bring the population back to over 500 today. Zoos also raise money for wildlife conservation in the wild through admission fees and donations.

But there are problems with zoos too. Animals in zoos often show signs of stress and boredom, like pacing back and forth or swaying. These are called stereotypic behaviors and they show that animals are not doing well psychologically. Also, most zoo animals are not endangered and were born in captivity, so keeping them doesn't directly help wild populations.

Zoos have evolved a lot over the years and modern zoos try to create more naturalistic habitats and enrichment activities for their animals. The question is whether this is enough to justify keeping animals in captivity at all. I think zoos can be justified if they prioritize animal welfare and genuine conservation outcomes, but many zoos still fall short of this standard. Better regulation and clear conservation mandates could help zoos fulfill their potential as conservation institutions rather than just entertainment venues.`,
    humanScores: { thesis: 14, evidence: 16, org: 15, lang: 14 }
  },
  {
    id: 7,
    quality: 'poor',
    title: 'Essay 7',
    text: `In todays society their is a lot of problems. One of this problems is that people dont read books anymore. Reading is very important and everyone should do it more. This essay is about why reading is good and people should read books.

First of all books make you smarter. When you read a book you learn new words and ideas. Smart people read a lot of books. Also reading is relaxing because you can forget about your problems. Also books are better then TV because TV is not educational mostly.

Another reason is that reading improves your writing. If you read good writing then you will write more good to. This is very obvious. Also students who read do better in school because they have better vocabulary.

In conclusion reading is very important and everyone should do it more. The world would be a better place if more people read books instead of watching TV or playing video games. I think schools should make students read more books and teachers should encourage reading. Reading is good for you in many ways as I have discussed in this essay.`,
    humanScores: { thesis: 6, evidence: 5, org: 8, lang: 4 }
  },
  {
    id: 8,
    quality: 'poor',
    title: 'Essay 8',
    text: `Global warming is real and its a big problem because of pollution and stuff. Scientists have said that temperatures are rising. Some people don't believe in climate change but they are wrong because there is proof. This essay will talk about why climate change is happening and what we should do.

The main cause is greenhouse gasses. Cars and factories produce CO2. CO2 makes a greenhouse effect. The ice caps are melting because of this. Sea levels are rising. Hurricanes are getting more worse. Also droughts and floods.

We need to do something about this. The government should make companies pollute less. Also people should drive electric cars and use solar panels. Recycling helps too. Other countries should work together like the Paris agreement. Everyone needs to help because its a global problem.

I believe strongly that we need to act now before its too late. Future generations will suffer if we don't do anything. The consequences are already happening around the world. Scientists are very worried. In conclusion we should all try harder to protect the environment.`,
    humanScores: { thesis: 7, evidence: 8, org: 9, lang: 7 }
  },
  {
    id: 9,
    quality: 'poor',
    title: 'Essay 9',
    text: `The internet is the best invention ever. It changed everything. Before internet people had to go to the library or call someone on the phone. Now you can do everything online. Online shopping amazon and ebay. Also social media like facebook and instagram. Also you can watch youtube videos and movies on netflix.

Internet helps businesses because they can reach more customers. Small businesses can sell to people in other countries. Amazon started in a garage and now it's the biggest company. Also ebay lets people sell their old stuff.

Internet also has some bad things. Hackers can steal your information. Also there is cyberbullying which is bad. Kids see bad content online. Also people spend too much time on phones which is not healthy.

In conclusion the internet is mostly good but also has some problems. We should use the internet wisely and be careful about privacy. Parents should watch what their kids do online. The internet will keep getting better with things like AI and virtual reality. The future will be very different because of the internet. Overall it is a good invention.`,
    humanScores: { thesis: 4, evidence: 5, org: 6, lang: 5 }
  },
  {
    id: 10,
    quality: 'good',
    title: 'Essay 10',
    text: `Universal basic income (UBI)—a regular, unconditional cash payment to all citizens—has moved from the fringes of economic debate to serious policy consideration. Pilots have been conducted in Finland, Kenya, Stockton California, and elsewhere, yielding a growing empirical record. This essay examines that evidence and argues that while UBI is not a panacea, targeted implementation for high-displacement populations is warranted given the accelerating pace of automation-driven labor disruption.

Proponents point to the Stockton SEED program, which gave 125 randomly selected residents $500 per month for two years. Researchers found that full-time employment among recipients increased from 28 percent to 40 percent—directly contradicting the assumption that cash transfers reduce work incentives. Mental health outcomes and financial stability also improved measurably. The Kenya GiveDirectly program, operating at larger scale, found similar positive effects with minimal evidence of reduced labor supply.

Critics raise legitimate fiscal concerns. A universal $1,000 monthly payment to all American adults would cost approximately $3 trillion annually—roughly equal to the entire current federal budget. Funding options—VAT increases, wealth taxes, carbon dividends—each carry their own economic distortions. There is also the risk of UBI replacing targeted benefits like Medicaid or food assistance, potentially harming vulnerable populations who need more support than a flat payment provides.

The evidence thus supports a narrower intervention: guaranteed income for workers displaced by automation in sectors where retraining is demonstrably insufficient. Rather than universal by design, the program would be universal in access but selective in uptake—maintaining work incentives while providing genuine security to those left behind by structural economic change.`,
    humanScores: { thesis: 21, evidence: 22, org: 21, lang: 20 }
  }
];

const QUALITY_LABELS = {
  excellent: 'Excellent',
  good: 'Good',
  average: 'Average',
  poor: 'Poor',
  custom: 'Custom'
};

const QUALITY_CLASSES = {
  excellent: 'q-excellent',
  good: 'q-good',
  average: 'q-average',
  poor: 'q-poor',
  custom: 'q-custom'
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { RUBRIC_CRITERIA, ESSAYS, QUALITY_LABELS, QUALITY_CLASSES };
}
