// Ready-made flashcards for A-level Economics, Business, Psychology and Maths, written for FocusRevise (not copied from any
// book or exam board). They work offline. "@ Topic" starts a topic, using the names in topiclist.js or logic2.js; then
// one card on each line: front >> back.
(root => {
  'use strict';
  const r = String.raw;
  const ECON = r`
@ Economic methodology and positive vs normative
What is a positive statement? >> A statement that can be tested with evidence. It can be true or false. Example: "A tax on sugar cuts sales of fizzy drinks."
What is a normative statement? >> An opinion about what should happen. It cannot be proved. Look for words such as should, ought, fair or too much.
What does "ceteris paribus" mean, and why do economists use it? >> All other things stay the same. It lets them look at the effect of one change at a time.
@ Scarcity, choice and opportunity cost
What is the basic economic problem? >> Resources are scarce but wants are unlimited, so choices must be made about what, how and for whom to produce.
What is opportunity cost? >> The next best alternative given up when a choice is made.
What are the four factors of production and their rewards? >> Land (rent), labour (wages), capital (interest) and enterprise (profit).
@ Production possibility frontiers
What does a PPF show? >> The most of two goods an economy can make when all its resources are used fully and efficiently.
What does a point inside the PPF show? >> Resources are unused or used badly, for example unemployment.
What moves the whole PPF outwards? >> More or better resources: investment, new technology, education, or more workers.
@ Specialisation and division of labour
What is division of labour? >> Splitting production into small tasks, with each worker doing one of them.
Give two gains and two problems of division of labour. >> Gains: workers get faster, and less time is lost between tasks. Problems: boredom, and the whole line stops if one stage fails.
What are the four functions of money? >> Medium of exchange, store of value, measure of value (unit of account), and standard of deferred payment.
@ Free market and mixed economies
How are resources allocated in a free market? >> By the price mechanism: buyers and sellers decide, and there is little or no government.
What is a mixed economy? >> One where some resources are allocated by markets and some by the government.
Which ideas link to Smith, Hayek and Marx? >> Smith: the invisible hand of the market. Hayek: prices carry information no planner has. Marx: capitalism exploits workers.
@ Rational decision making
What do consumers, firms and governments aim for if they are rational? >> Consumers: greatest utility. Firms: greatest profit. Governments: greatest social welfare.
What does "thinking at the margin" mean? >> Comparing the extra benefit of one more unit with its extra cost.
What is diminishing marginal utility? >> Each extra unit consumed gives less extra satisfaction than the one before.
@ Behavioural economics
What is bounded rationality? >> People want to choose well, but they lack the time, information or ability to work out the best choice.
What is a nudge? >> A change in how choices are presented that guides behaviour without banning anything or changing prices much. Example: automatic pension enrolment.
What is the difference between anchoring and the availability bias? >> Anchoring: relying too much on the first figure seen. Availability: judging by examples that come easily to mind.
@ Demand and the demand curve
What is demand? >> The quantity that consumers are willing and able to buy at each price in a given time.
What causes a movement along a demand curve, and what causes a shift? >> Movement: a change in the good's own price. Shift: anything else, such as income, tastes, population or the price of related goods.
Why does demand slope down? >> Income effect: a lower price makes incomes go further. Substitution effect: the good becomes cheaper than its alternatives.
@ Price elasticity of demand
What is the formula for PED? >> % change in quantity demanded ÷ % change in price
How does total revenue change when price rises and demand is inelastic? >> It rises, because quantity falls by a smaller percentage than price rises.
Name four things that make demand more price elastic. >> Many close substitutes, a large share of income, a luxury, and a longer time to adjust.
@ Income elasticity of demand
What is the formula for YED? >> % change in quantity demanded ÷ % change in real income
What do YED values say about the type of good? >> Negative: inferior. Between 0 and 1: normal necessity. Above 1: normal luxury.
Why does a firm want to know its YED? >> To forecast sales over the trade cycle. High YED means sales jump in a boom and fall hard in a recession.
@ Cross elasticity of demand
What is the formula for XED? >> % change in quantity demanded of good A ÷ % change in price of good B
What does the sign of XED tell you? >> Positive: substitutes. Negative: complements. Zero: unrelated goods.
What does a high positive XED mean for a firm? >> The rival's product is a close substitute, so a price cut by the rival takes many customers.
@ Supply and the supply curve
What is supply? >> The quantity that producers are willing and able to sell at each price in a given time.
Name five things that shift supply. >> Costs of production, technology, indirect taxes, subsidies, and the number of firms. Weather matters too for crops.
Why does supply slope up? >> A higher price makes extra output worth its higher marginal cost, and draws firms into the market.
@ Price elasticity of supply
What is the formula for PES? >> % change in quantity supplied ÷ % change in price
What makes supply more price elastic? >> Spare capacity, stocks that are easy to store, factors that move easily, and more time.
Why is the supply of fresh crops very inelastic in the short run? >> They take months to grow and cannot be stored for long, so farmers cannot react quickly to price.
@ Price determination and equilibrium
What is market equilibrium? >> The price where quantity demanded equals quantity supplied, so there is no pressure to change.
What happens when price is above equilibrium? >> Excess supply. Sellers cut prices until the surplus has gone.
What happens to price and quantity when demand rises? >> Both rise. The size of each change depends on the price elasticity of supply.
@ Price mechanism and functions of price
What are the three main functions of price? >> Rationing (limits demand when a good is scarce), signalling (shows where resources are wanted) and incentive (gives a reason to act).
How does a rise in demand move resources, step by step? >> Price rises, which signals a shortage. Higher profit is an incentive for firms to supply more, so resources move in.
What is the difference between the signalling and incentive functions? >> Signalling gives information. The incentive is the reward that makes people act on it.
@ Consumer and producer surplus
What is consumer surplus? >> The difference between what consumers are willing to pay and what they do pay.
What is producer surplus? >> The difference between the price producers receive and the lowest price they would accept.
Where are the two surpluses on a diagram? >> Consumer surplus: below demand and above price. Producer surplus: above supply and below price.
@ Indirect taxes and subsidies
How does an indirect tax change the supply curve? >> It raises firms' costs, so supply shifts up (left) by the amount of the tax.
How does an ad valorem tax look different from a specific tax? >> Specific: a parallel shift. Ad valorem: the gap widens as price rises, because the tax is a percentage.
Name one strength and two problems of a subsidy. >> Strength: raises output of goods with external benefits. Problems: opportunity cost for the government, and firms may become inefficient.
@ Tax incidence
What is tax incidence? >> How the burden of a tax is shared between consumers and producers.
Who pays most of an indirect tax when demand is less elastic than supply? >> Consumers, because they do not cut back much when the price rises.
How do you show the consumer's share on a diagram? >> (New price − old price) × new quantity. The rest of the tax is paid by producers.
@ Alternative views of consumer behaviour
Give three reasons why consumers may not maximise utility. >> Habit, the influence of other people, and weakness at doing the sums (computation).
What is herding? >> Copying what others do instead of deciding for yourself, as in a housing or share price bubble.
What is the difference between System 1 and System 2 thinking? >> System 1: fast and automatic. System 2: slow and careful. Many poor choices come from System 1.
@ Market failure
What is market failure? >> When the free market leads to a misallocation of resources, so social welfare is not at its highest.
Name the main types of market failure. >> Externalities, public goods, information gaps, monopoly power, factor immobility and inequality.
What is the difference between complete and partial market failure? >> Complete: there is no market at all (missing market). Partial: the good is made, but at the wrong quantity or price.
@ Externalities
What is an externality? >> A cost or benefit to a third party who is not part of the transaction.
Which equation links social, private and external costs? >> Social cost = private cost + external cost. The same pattern works for benefits.
Where is the welfare loss for a negative production externality? >> The triangle between MSC and MSB, from the social optimum to the market output. It points to the optimum.
@ Public goods and free riders
What two features make a pure public good? >> Non-excludable: you cannot stop people using it. Non-rival: one person's use does not leave less for others.
What is the free rider problem? >> People benefit without paying, so private firms cannot make a profit and the good is not provided.
What is a quasi-public good? >> One that is only partly non-rival or non-excludable, such as a road that can have a toll or become crowded.
@ Information gaps and asymmetric information
What is asymmetric information? >> One side of a deal knows more than the other. Example: the seller of a used car.
How do information gaps lead to market failure? >> People buy too much or too little because they misjudge the costs or benefits.
What is the difference between moral hazard and adverse selection? >> Moral hazard: taking more risk after a deal because someone else pays. Adverse selection: the riskiest people are the most likely to sign up.
@ Merit and demerit goods
Why are merit goods under-consumed? >> People underrate the benefit to themselves (information failure), and there are often external benefits.
Why are demerit goods over-consumed? >> People underrate the harm to themselves, and there are often external costs.
Why is a merit good not a public good? >> A merit good such as education is excludable and rival. A public good is neither.
@ Government intervention in markets
Name six ways a government can correct market failure. >> Indirect taxes, subsidies, price controls, tradable permits, regulation, and state provision or information.
What is the main strength and weakness of regulation? >> Strength: simple and certain, as in a ban. Weakness: it costs money to enforce, and gives no reason to do better than the rule.
Name three points to judge any government policy on. >> Price elasticity of demand, the size of the tax or subsidy (hard to value), and unintended effects.
@ Maximum and minimum prices
Where must a maximum price be to have an effect, and what does it cause? >> Below equilibrium. It causes excess demand, so queues or a hidden market may appear.
Where must a minimum price be to have an effect, and what does it cause? >> Above equilibrium. It causes excess supply.
Why might a minimum price for alcohol help more than a tax? >> It targets cheap, strong drinks used by heavy drinkers. But the extra revenue goes to sellers, not to the government.
@ Tradable pollution permits
How do tradable pollution permits work? >> The government caps total pollution and issues permits. Firms that cut pollution can sell their spare permits to others.
Why can permits cut pollution at a lower cost than one rule for all? >> Firms that can cut cheaply do so and sell permits. Those with high costs buy permits instead.
Name two problems with pollution permits. >> If too many are issued the price is too low to matter, and checking emissions is costly.
@ Government failure
What is government failure? >> When intervention leads to a net welfare loss: it makes the allocation of resources worse.
Name four causes of government failure. >> Distorted price signals, unintended consequences, high administration costs, and information gaps.
Give an example of an unintended consequence. >> High tobacco taxes can lead to smuggling, so tax revenue falls and health does not improve as planned.
@ Measures of economic performance
What are the main measures of how an economy is doing? >> Real GDP growth, inflation, unemployment and the current account balance.
What does a price index of 108 mean if the base year is 100? >> Prices are 8% higher than in the base year.
Why is GDP per head a limited guide to living standards? >> It ignores inequality, unpaid work, the hidden economy, leisure and the environment.
@ GDP and real vs nominal
What is the difference between nominal and real GDP? >> Nominal is at current prices. Real GDP has had inflation removed.
Why use purchasing power parity to compare countries? >> It adjusts for different price levels, so it shows what incomes can really buy.
What is the difference between GDP and GNI? >> GDP: output made inside the country. GNI: GDP plus net income from abroad.
@ Inflation and CPI
How is CPI worked out? >> A survey finds what households buy. Each item gets a weight by its share of spending. Price changes are averaged with those weights.
What is the difference between disinflation and deflation? >> Disinflation: prices still rise, but more slowly. Deflation: the price level falls.
What are the two main causes of inflation? >> Demand-pull (AD grows faster than output can) and cost-push (firms' costs rise, so SRAS falls).
@ Unemployment measures and types
What is the difference between the claimant count and the Labour Force Survey? >> Claimant count: people who claim unemployment-related benefits. LFS: people without work who looked in the last 4 weeks and can start within 2.
Name four types of unemployment. >> Structural, frictional, seasonal and cyclical (demand-deficient).
What is the unemployment rate a percentage of? >> The labour force (employed + unemployed), not the whole population.
@ Balance of payments
What are the parts of the current account? >> Trade in goods, trade in services, primary income (such as profits and interest) and secondary income (transfers).
Why is a current account deficit not always bad? >> It can come from imports of machinery that raise future output, and can be paid for by investment from abroad.
Name three causes of a current account deficit. >> A strong exchange rate, high inflation compared with rivals, and fast growth in incomes that pulls in imports.
@ Aggregate demand and its components
What is the formula for aggregate demand? >> AD = C + I + G + (X − M)
Why does the AD curve slope down? >> A lower price level raises real wealth, makes exports more competitive, and tends to lower interest rates.
Which component of UK aggregate demand is the largest? >> Consumption, at about 60%.
@ Consumption and saving
What is the marginal propensity to consume (MPC)? >> The share of any extra income that is spent: change in consumption ÷ change in income.
Name four things that affect consumption. >> Disposable income, interest rates, confidence and wealth (such as house prices).
What is the wealth effect? >> When assets such as houses rise in value, people feel richer, so they spend more and save less.
@ Investment
What is investment in economics? >> Spending by firms on capital goods, such as machines and buildings. Buying shares does not count.
What is the difference between gross and net investment? >> Net investment = gross investment − depreciation. Only net investment adds to the capital stock.
What is the accelerator effect? >> Investment depends on the rate of change of GDP. Faster growth makes firms invest; slower growth can make investment fall.
@ Government spending
What counts as G in aggregate demand? >> Spending on goods and services, such as schools and NHS wages. Transfer payments, such as pensions, are not included.
What is discretionary fiscal policy? >> A deliberate change in spending or taxes, unlike automatic stabilisers, which work by themselves.
What is crowding out? >> More government borrowing raises interest rates or uses scarce resources, so private investment falls.
@ Net exports
How does a weaker pound affect net exports? >> Exports get cheaper abroad and imports dearer, so net exports should rise in time if demand is elastic enough.
Name four things that affect net exports. >> The exchange rate, incomes at home, incomes abroad, and protectionism. Price and quality matter too.
Why does growth at home often cut net exports? >> People spend some of the extra income on imports, but exports do not rise.
@ Aggregate supply (short run)
What shifts SRAS? >> A change in firms' costs: wages, raw materials, energy, taxes on firms, or the exchange rate.
What is the effect of a fall in SRAS? >> The price level rises and real GDP falls. This is cost-push inflation.
What is a supply-side shock? >> A sudden change in costs or supply, such as an oil price jump.
@ Long-run aggregate supply
What does LRAS show? >> The most an economy can produce when all its resources are fully used.
What shifts LRAS to the right? >> More or better factors of production: technology, education, investment, migration, or more competition.
What is the difference between SRAS and LRAS shifts? >> SRAS: costs change. LRAS: the quantity or quality of resources changes.
@ Keynesian vs classical LRAS
What does the classical LRAS curve look like, and why? >> Vertical at full employment. In the long run, wages and prices adjust, so AD changes only the price level.
What does the Keynesian LRAS curve look like? >> Flat when there is a lot of spare capacity, then rising as bottlenecks appear, then vertical at full capacity.
Why does the choice of LRAS curve matter for policy? >> In the Keynesian view, higher AD can raise output in a slump. In the classical view it only causes inflation in the long run.
@ National income and the circular flow
What are the three ways to measure national income? >> National output, national income and national expenditure. In theory they are equal.
What flows between households and firms? >> Households supply factors and get income. They spend it on goods and services from firms.
What is the difference between income and wealth? >> Income is a flow over time, such as wages. Wealth is a stock of assets, such as a house.
@ Injections and withdrawals
Name the three injections. >> Investment, government spending and exports.
Name the three withdrawals. >> Saving, taxation and imports.
What happens when injections are greater than withdrawals? >> National income rises until the two are equal again.
@ The multiplier
What is the multiplier effect? >> A rise in injections leads to a larger final rise in national income, because one person's spending is another's income.
What are the two formulas for the multiplier? >> 1 ÷ (1 − MPC), or 1 ÷ (MPS + MPT + MPM), which is 1 ÷ MPW.
What makes the multiplier small? >> A high marginal propensity to save, to be taxed or to import. All three take money out of the circular flow.
@ Economic growth: causes and constraints
What is the difference between actual and potential growth? >> Actual: a rise in real GDP. Potential: a rise in the capacity of the economy (LRAS shifts right).
Name four causes of long-run growth. >> Investment, better education and skills, new technology, and more workers.
Name four things that hold growth back in poorer countries. >> Weak infrastructure, low savings, corruption, and dependence on one export.
@ Output gaps
What is a negative output gap? >> Actual output is below potential output. There is spare capacity and unemployment.
What is a positive output gap? >> Actual output is above potential for a short time, for example with overtime. Inflation tends to rise.
Why are output gaps hard to measure? >> Potential output cannot be seen; it is an estimate, and data are often revised.
@ Trade (business) cycle
What are the four stages of the trade cycle? >> Boom, slowdown (downturn), recession and recovery.
What is a recession? >> Real GDP falls for two quarters in a row.
What are the signs of a boom? >> Fast growth, low unemployment, rising inflation, high confidence, and more tax revenue.
@ Benefits and costs of growth
Name three benefits of economic growth. >> Higher incomes, more jobs, and more tax revenue to spend on public services.
Name three costs of economic growth. >> Pollution and used-up resources, wider inequality, and inflation if AD grows too fast.
What is sustainable growth? >> Growth that does not harm the ability of future generations to meet their needs.
@ Macroeconomic objectives
Name the four main macroeconomic objectives. >> Economic growth, low unemployment, low and stable inflation, and a balanced current account.
What is the UK inflation target? >> 2% a year, measured by CPI. The Governor writes to the Chancellor if it is more than 1 point away.
Name three other objectives a government may have. >> A balanced budget, protecting the environment, and more equal incomes.
@ Conflicts between objectives
What does the short-run Phillips curve show? >> A trade-off: lower unemployment goes with higher inflation.
Why can growth harm the current account? >> Higher incomes pull in more imports.
How can supply-side policies ease the conflicts? >> LRAS shifts right, so output can rise and unemployment fall without higher inflation.
@ Demand-side policies
What are the two types of demand-side policy? >> Fiscal policy (government spending and tax) and monetary policy (interest rates, QE).
What is the main limit of demand-side policy? >> With little spare capacity, higher AD mostly raises prices, not output.
Which policies would you pick in a deep recession, and why? >> Expansionary fiscal and monetary policy, because spare capacity means output can rise with little inflation.
@ Monetary policy and the Bank of England
How does a higher Bank Rate cut inflation? >> Borrowing costs more and saving pays more, so consumption and investment fall. The pound may rise, cutting net exports. AD falls.
Who sets UK interest rates? >> The Monetary Policy Committee of the Bank of England. It has nine members and is independent of the government.
Name two limits of interest rate changes. >> The full effect can take up to two years, and fixed-rate mortgages delay it. Banks may not pass on the change.
@ Quantitative easing
What is quantitative easing? >> The central bank creates money electronically to buy assets, mainly government bonds.
How does QE raise AD? >> Bond prices rise and yields fall, so borrowing is cheaper. Sellers of bonds buy other assets, and banks have more to lend.
Name two risks of QE. >> Higher asset prices make inequality worse, and there may be inflation if money grows too fast.
@ Fiscal policy
What is expansionary fiscal policy? >> Higher government spending or lower taxes, to raise AD.
What are automatic stabilisers? >> Taxes and benefits that soften the cycle by themselves. In a recession, tax revenue falls and benefit spending rises.
What is the difference between a budget deficit and the national debt? >> Deficit: spending above revenue in one year. Debt: the total owed from all past borrowing.
@ Supply-side policies
What is the aim of supply-side policies? >> To raise the capacity of the economy, so LRAS shifts right.
What is the difference between market-based and interventionist policies? >> Market-based: less state, such as tax cuts, deregulation and privatisation. Interventionist: the state spends, such as on training and roads.
Name two weaknesses of supply-side policies. >> They take a long time to work, and some cost a lot or widen inequality.
@ Business growth and size
What is the difference between organic and external growth? >> Organic: a firm grows from within, for example by new shops. External: it joins with or buys another firm.
Why do some firms stay small? >> A niche market, few economies of scale, lack of finance, or an owner who wants control.
What is a demerger? >> A firm splits into two or more separate firms, often to focus on its main business or avoid diseconomies of scale.
@ Mergers and takeovers
What are the types of integration? >> Horizontal: same stage, same industry. Vertical: different stage (backward to the supplier, forward to the customer). Conglomerate: different industries.
Give one gain and one risk of vertical integration. >> Gain: control over supply or sales. Risk: the firm lacks experience at the new stage.
Why do many mergers fail? >> Culture clashes, paying too much, and diseconomies of scale.
@ Business objectives
Where is profit maximised? >> At the output where MC = MR.
Where is revenue maximised, and where are sales maximised? >> Revenue: MR = 0. Sales (with normal profit): AR = AC.
What is satisficing? >> Making enough profit to keep shareholders happy while following other aims.
@ Principal-agent problem
What is the principal-agent problem? >> Managers (agents) may follow their own aims instead of those of the owners (principals), who cannot see everything they do.
How can firms reduce the principal-agent problem? >> Pay managers in shares or bonuses linked to performance, and check their work more closely.
Why does the problem grow with the size of a firm? >> Ownership is spread over many shareholders, so each has little power or reason to check on managers.
@ Revenue (TR, AR, MR)
What are the formulas for TR, AR and MR? >> TR = P × Q. AR = TR ÷ Q, which equals price. MR = change in TR ÷ change in Q.
How are AR and MR linked on a downward-sloping demand curve? >> MR falls twice as steeply as AR.
What is MR when total revenue is at its highest? >> Zero. At that point PED is −1.
@ Short-run costs
What is the short run? >> The time when at least one factor of production is fixed.
What is the law of diminishing returns? >> As more of a variable factor is added to a fixed factor, the extra output from each unit falls in the end. This makes MC rise.
Where does MC cross AC and AVC? >> At the lowest point of each.
@ Long-run costs
What is the long run? >> The time when all factors of production can be changed.
What shape is the LRAC curve and why? >> U-shaped or L-shaped. Economies of scale pull it down; diseconomies may push it up.
What is the minimum efficient scale? >> The lowest output at which long-run average cost is at its lowest.
@ Economies and diseconomies of scale
Name five internal economies of scale. >> Technical, purchasing (bulk buying), managerial, financial and marketing. Risk-bearing is another.
What are external economies of scale? >> Average costs fall because the whole industry grows, for example a skilled local workforce.
What causes diseconomies of scale? >> Poor communication, weak coordination and low motivation in a very large firm.
@ Normal and supernormal profit
What is normal profit? >> The least profit needed to keep a firm in its market. TR = TC, and opportunity cost is included in costs.
What is the short-run shutdown point? >> A firm shuts down if price is below average variable cost (AR < AVC).
Why can a loss-making firm keep going in the short run? >> If AR is above AVC it covers all variable costs and some fixed costs, so it loses less than by closing.
@ Economic efficiency
What are the conditions for productive and allocative efficiency? >> Productive: output at the lowest AC (MC = AC). Allocative: P = MC.
What is dynamic efficiency? >> Efficiency gained over time from investing supernormal profit in new products and better methods.
What is X-inefficiency? >> Waste that puts costs above the AC curve, common in firms with little competition.
@ Perfect competition
Name the features of perfect competition. >> Many buyers and sellers, identical products, perfect information, no barriers to entry or exit, and firms are price takers.
What happens to supernormal profit in the long run? >> New firms enter, supply rises and price falls until only normal profit is left.
Is perfect competition efficient in the long run? >> Productively and allocatively, yes. It is not dynamically efficient, as there is no supernormal profit to invest.
@ Monopolistic competition
Name the features of monopolistic competition. >> Many small firms, slightly different products, low barriers to entry, and some price-setting power.
What is the long-run position of a firm in monopolistic competition? >> Normal profit: AR just touches AC at the output where MC = MR.
Is it efficient in the long run? >> No: P is above MC, and AC is not at its lowest. Consumers do gain more choice.
@ Oligopoly
Name the features of an oligopoly. >> A few firms dominate, high concentration ratio, barriers to entry, different products, and firms depend on each other's decisions.
How do you work out a 4-firm concentration ratio? >> Add the market shares of the four largest firms.
How do oligopolists compete without cutting price? >> Advertising, branding, loyalty cards, quality and new products.
@ Game theory
What does the prisoner's dilemma show? >> Two firms that act in their own interest can end up worse off than if they worked together.
What is a dominant strategy? >> The best choice for a firm whatever its rival does.
What is a Nash equilibrium? >> A result where no firm can do better by changing its own choice, given what the others do.
@ Kinked demand curve
Why does the kinked demand curve have a kink? >> Rivals ignore a price rise, so demand is elastic above the price. They match a price cut, so demand is inelastic below it.
What does the model explain? >> Why prices stay the same in an oligopoly even when costs change: MC can move in the gap in MR.
Give one weakness of the kinked demand model. >> It does not explain how the price was set in the first place.
@ Collusion and cartels
What is the difference between overt and tacit collusion? >> Overt: a formal agreement, usually illegal. Tacit: firms follow each other without an agreement, as in price leadership.
What makes a cartel likely to break down? >> Each firm gains by cheating. New entrants, different costs and fines for collusion also weaken it.
Which conditions help collusion? >> Few firms, similar costs and products, high barriers to entry, and steady demand.
@ Price discrimination
What is third-degree price discrimination? >> Charging different groups different prices for the same good, when costs are the same.
What three conditions are needed? >> Some price-setting power, groups with different price elasticities, and no resale between them.
Which group pays the higher price? >> The one with more inelastic demand.
@ Monopoly
What is a pure monopoly, and what share is a legal monopoly in the UK? >> Pure: one firm supplies the whole market. Legal: a firm has 25% or more of the market.
Name two costs and two benefits of monopoly. >> Costs: higher price and lower output, and X-inefficiency. Benefits: economies of scale, and profit to spend on research.
Where does a profit-maximising monopoly set price? >> Find output where MC = MR, then go up to the AR curve.
@ Natural monopoly
What is a natural monopoly? >> A market where one firm can supply everyone at a lower average cost than two or more could, such as a rail network.
Why is competition wasteful in a natural monopoly? >> Fixed costs are huge, so building a second network would double them and raise average costs.
What happens if a natural monopoly is made to charge P = MC? >> It makes a loss, because MC is below AC. It would need a subsidy.
@ Monopsony
What is a monopsony? >> A market with one main buyer, such as the NHS for nurses, or a big supermarket for farmers.
What does a monopsony employer do to wages and jobs? >> Both are lower than in a competitive labour market.
Who can gain from a monopsony? >> The buyer gets lower costs, and customers may get lower prices. Suppliers lose.
@ Contestable markets
What is a contestable market? >> One with a threat of new firms, because barriers to entry and exit are low.
What are sunk costs, and why do they matter? >> Costs that cannot be recovered on leaving, such as advertising. High sunk costs make a market less contestable.
What is hit-and-run competition? >> A firm enters when profit is high, then leaves when profit falls. This threat keeps prices down.
@ Barriers to entry
Name five barriers to entry. >> Economies of scale, patents and licences, high start-up costs, strong brands, and control of key resources.
What is limit pricing? >> Setting price low enough to keep new firms out.
What is predatory pricing? >> Setting price below average variable cost to drive rivals out. It is illegal.
@ Demand for labour
What does "derived demand" mean? >> Demand for labour comes from demand for the goods that workers make.
What is marginal revenue product (MRP)? >> Marginal physical product × marginal revenue: the extra revenue from one more worker.
What makes demand for labour more wage elastic? >> Workers easy to replace with machines, wages a large part of costs, elastic demand for the product, and more time.
@ Supply of labour
Name five things that affect the supply of labour to a job. >> Wage, qualifications needed, working conditions, wages in other jobs, and migration.
What is the difference between occupational and geographical immobility? >> Occupational: workers lack the skills to change job. Geographical: they cannot move area, often because of house prices.
Why might one person's labour supply curve bend backwards? >> At high wages, the income effect can beat the substitution effect, so they choose more leisure.
@ Wage determination
How is the wage set in a competitive labour market? >> Where demand for labour (MRP) meets supply of labour.
Why do doctors earn more than cleaners? >> High MRP and inelastic demand, plus inelastic supply because of long training.
What effect can a trade union have on wages? >> It can push the wage above equilibrium, which may cut jobs. Against a monopsony it can raise both.
@ National minimum wage
What happens in a competitive market if the minimum wage is above equilibrium? >> Workers supply more labour but firms want less, so there is unemployment.
Why might a minimum wage not cause unemployment? >> With a monopsony, jobs can rise. Higher pay can also raise productivity and spending.
What decides how many jobs are lost? >> How far the wage is above equilibrium, and the wage elasticity of demand for labour.
@ Labour market imperfections
Name four labour market imperfections. >> Monopsony, trade unions, discrimination, and immobility of labour.
In a monopsony, where are employment and the wage set? >> Employment: where MCL = MRP. Wage: read down to the supply curve at that number of workers.
How does discrimination affect wages? >> Demand for the affected group falls, so they get lower wages and fewer jobs, below their true MRP.
@ Competition policy
What does the Competition and Markets Authority (CMA) do? >> It looks into mergers and unfair practices such as cartels. It can block mergers and fine firms.
Why might a merger be allowed even if it cuts competition? >> Economies of scale may bring lower prices, and the firms may face strong foreign rivals.
Name two problems for a competition regulator. >> Firms know more than the regulator (asymmetric information), and there is a risk of regulatory capture.
@ Regulation and privatisation
What is privatisation? >> Selling a state-owned business to the private sector.
Give two arguments for and two against privatisation. >> For: the profit motive cuts waste, and the sale raises money. Against: it may create a private monopoly, and social aims may be ignored.
What is the RPI − X price cap? >> Prices may rise by inflation minus X%, so the firm must raise efficiency by X% to keep its profit.
@ Nationalisation
What is nationalisation? >> The government takes ownership of a private firm or industry.
Give two arguments for nationalisation. >> A natural monopoly can be run for social welfare, and external benefits can be counted.
Give two arguments against nationalisation. >> No profit motive, so costs may rise (X-inefficiency), and taxpayers carry the losses.
@ Globalisation
What is globalisation? >> The growing integration of the world's economies through trade, investment, migration and shared technology.
Name four causes of globalisation. >> Cheaper transport and communication, trade liberalisation, growth of multinationals, and freer movement of capital.
Name one gain and one cost of globalisation for a developing country. >> Gain: jobs and investment. Cost: low-paid work, or profits sent abroad.
@ Comparative and absolute advantage
What is the difference between absolute and comparative advantage? >> Absolute: making more with the same resources. Comparative: making it at a lower opportunity cost.
When can two countries gain from trade? >> When their opportunity costs differ, and the terms of trade lie between those opportunity costs.
Name three assumptions behind comparative advantage. >> No transport costs, no economies of scale (constant costs), and factors that move easily between industries.
@ Terms of trade
What is the formula for the terms of trade? >> (Index of export prices ÷ index of import prices) × 100
What does an "improvement" in the terms of trade mean? >> Export prices rise compared with import prices, so a country can buy more imports for each export.
Why might an improvement harm the balance of trade? >> Exports are dearer. If demand for them is elastic, export revenue falls.
@ Trading blocs and the WTO
What is the difference between a free trade area and a customs union? >> Both remove tariffs between members. A customs union also has one common tariff on non-members.
What are trade creation and trade diversion? >> Creation: buying moves to a cheaper member. Diversion: buying moves from a cheaper non-member to a dearer member.
What are the two main roles of the World Trade Organization? >> To help cut trade barriers, and to settle trade disputes between members.
@ Protectionism
Name five kinds of protectionism. >> Tariffs, quotas, subsidies to home firms, embargoes, and rules or standards (red tape).
Give three arguments for protectionism. >> To protect infant industries, stop dumping, and save jobs.
Who gains and who loses from a tariff? >> Gain: home producers and the government. Lose: consumers and foreign producers. There is a net welfare loss.
@ Exchange rate systems
What are the three exchange rate systems? >> Floating: set by demand and supply. Fixed: set by the government. Managed: floating, but the central bank steps in.
What makes a floating currency rise? >> More demand for it, for example from higher interest rates, more exports or more investment from abroad.
What is the difference between depreciation and devaluation? >> Depreciation: a floating rate falls through the market. Devaluation: a government lowers a fixed rate.
@ Exchange rate changes and the economy
What does SPICED stand for? >> Strong Pound: Imports Cheaper, Exports Dearer.
How does a weaker pound affect inflation? >> Import prices rise (cost-push), and higher net exports add to AD (demand-pull).
Why might a weaker pound not help exporters much? >> They may need dearer imported parts, and demand may depend more on quality than on price.
@ Marshall-Lerner and J-curve
What is the Marshall-Lerner condition? >> A depreciation improves the current account only if the PEDs of exports and imports add up to more than 1 (ignoring signs).
What does the J-curve show? >> After a depreciation, the current account gets worse at first, then better.
Why does it get worse at first? >> Demand is inelastic in the short run: contracts are fixed, and it takes time to find new suppliers.
@ International competitiveness
What are two measures of international competitiveness? >> Relative unit labour costs and relative export prices.
What raises a country's competitiveness? >> Higher productivity, lower wage costs, low inflation, a weaker currency, better infrastructure and quality.
What is the formula for unit labour cost? >> Total labour cost ÷ total output
@ Absolute and relative poverty
What is absolute poverty? >> Not having enough income for basic needs, such as food, shelter and clean water. It is measured by a fixed poverty line.
What is relative poverty in the UK? >> Household income below 60% of the median.
Why can relative poverty rise when everyone gets richer? >> If middle incomes grow faster than low incomes, more people fall below 60% of the median.
@ Inequality and the Lorenz curve
What does the Lorenz curve show? >> The share of income (or wealth) held by each share of the population, from poorest to richest.
What does it mean if the curve moves further from the diagonal? >> Income is less equal.
Name four causes of income inequality. >> Different skills and wages, unemployment, ownership of assets, and tax and benefit rules.
@ Gini coefficient
How is the Gini coefficient worked out from a Lorenz diagram? >> Area between the diagonal and the curve (A) ÷ total area under the diagonal (A + B)
What do Gini values of 0 and 1 mean? >> 0: perfect equality. 1: one person has all the income.
Give one limit of the Gini coefficient. >> Two countries with the same figure can have very different patterns of inequality.
@ Measures of development (HDI)
What are the three parts of the Human Development Index? >> Health (life expectancy), education (mean and expected years of schooling) and living standards (real GNI per head at PPP).
What do HDI values near 0 and near 1 mean? >> Near 1: high human development. Near 0: low.
What does HDI leave out? >> Inequality, political freedom, the environment and safety.
@ Factors affecting growth and development
What is primary product dependency, and why is it a risk? >> Relying on exports of raw materials. Prices swing, and demand grows slowly as world incomes rise.
What is the savings gap in the Harrod-Domar model? >> The gap between the savings needed for growth and what people do save. Low incomes mean low savings, so little investment.
Name three non-economic things that hold back development. >> Corruption, war or unstable government, and poor health.
@ Strategies for development
Name three market-led strategies for development. >> Trade liberalisation, promoting foreign direct investment, and microfinance. Privatisation is another.
Name three interventionist strategies. >> Investing in human capital, infrastructure, and protecting infant industries. Buffer stocks are another.
What does the Lewis model say? >> Moving spare workers from farming to industry raises output, profit and investment, so the economy grows.
@ Aid and debt relief
What is the difference between bilateral, multilateral and tied aid? >> Bilateral: country to country. Multilateral: through a body such as the World Bank. Tied: must be spent on the donor's goods.
Give one argument for and one against aid. >> For: it can fill the savings gap and save lives. Against: it can feed corruption or dependency.
Why might debt relief help development? >> Money for interest can go to health and schools instead. The risk is moral hazard: countries may borrow too much again.
@ The financial sector
Name four roles of financial markets. >> To help people save, lend to firms and households, make it easy to buy and sell, and provide forward markets and shares.
What is the difference between money markets and capital markets? >> Money markets: short-term lending, up to a year. Capital markets: long-term finance, such as shares and bonds.
What is the difference between a commercial and an investment bank? >> Commercial: takes deposits and lends to the public. Investment: helps firms issue shares and trades in securities.
@ Role of the central bank
Name four roles of a central bank. >> Sets monetary policy, is banker to the government, is banker to the banks (lender of last resort), and regulates the financial system.
What does "lender of last resort" mean? >> It lends to banks that are short of cash, to stop panic.
Which two UK bodies watch over banks and financial firms? >> The PRA (safety of banks and insurers) and the FCA (treatment of consumers). The FPC looks at risks to the whole system.
@ Market failure in the financial sector
Name five types of market failure in finance. >> Asymmetric information, externalities, moral hazard, speculation and market bubbles, and market rigging.
What is moral hazard in banking? >> Banks take large risks because they expect the state to bail them out.
Give an example of an externality from banking. >> The 2008 crisis: taxpayers paid for bailouts, and people outside banking lost their jobs.
@ Public expenditure
What is the difference between current, capital and transfer spending? >> Current: day-to-day, such as wages. Capital: long-lasting, such as hospitals. Transfer: benefits and pensions, with nothing given in return.
Name three reasons why public spending changes as a share of GDP. >> An ageing population, the trade cycle, and political choices.
What is the risk of a high level of public spending? >> Higher taxes or borrowing, and possible crowding out of private firms.
@ Taxation
What is the difference between progressive, proportional and regressive taxes? >> As income rises, the share of income paid rises, stays the same, or falls.
What is the difference between direct and indirect taxes? >> Direct: on income or profit, such as income tax. Indirect: on spending, such as VAT.
What does the Laffer curve suggest? >> Above a certain tax rate, a higher rate brings in less revenue, because people work less, avoid tax or leave.
@ Public sector finances: deficit and debt
What is the difference between a cyclical and a structural deficit? >> Cyclical: caused by a downturn, and goes when the economy recovers. Structural: still there at full employment.
Name three problems of a high national debt. >> High interest payments (opportunity cost), possible higher interest rates, and a burden on future taxpayers.
Why might a deficit fall without any policy change? >> Growth raises tax revenue and cuts benefit spending.
@ Austerity
What is austerity? >> Cutting government spending or raising taxes to reduce a budget deficit.
Why can austerity fail to cut the deficit? >> Lower AD reduces growth, so tax revenue falls and benefit spending rises.
Give one argument in favour of austerity. >> It can calm lenders, which keeps interest rates low and cuts the cost of debt.
@ Macroeconomic policies in a global context
How can a government reduce poverty and inequality? >> Progressive taxes, benefits, a higher minimum wage, and better education and health care.
How can governments limit the power of global companies? >> Rules on transfer pricing, limits on ownership, and agreements between countries on tax.
Why might a policy that worked in one country fail in another? >> Different starting points: spare capacity, openness to trade, trust in the government, and shocks from abroad.
`;
  const BUS = r`
@ Mission and objectives
What is the difference between a mission and an objective? >> Mission: the overall purpose of the business. Objective: a target to reach on the way.
What does SMART stand for? >> Specific, Measurable, Achievable, Relevant (or realistic), Time-bound.
Name five common business objectives. >> Survival, profit, growth, cash flow, and social or ethical aims.
@ Business types and ownership
What is the difference between unlimited and limited liability? >> Unlimited: the owner can lose personal belongings to pay debts. Limited: owners can lose only what they invested.
What is the difference between a private and a public limited company? >> A plc can sell shares to the public on the stock exchange. A private limited company cannot.
Why might a business choose to become a plc? >> To raise a lot of capital. The costs: risk of takeover, more rules, and pressure for short-term profit.
@ Stakeholders
What is a stakeholder? >> Anyone with an interest in a business: owners, employees, customers, suppliers, lenders, the local community and the government.
Give an example of a conflict between stakeholders. >> Shareholders want higher profit; employees want higher pay.
What does stakeholder mapping compare? >> The power of each group with its level of interest. High power and high interest: manage closely.
@ The external environment
Name the main parts of the external environment. >> Political, economic, social, technological, legal and environmental factors, plus competition.
How do higher interest rates affect a business? >> Loans cost more, and customers with debts spend less. Firms with high gearing and luxury goods are hit hardest.
How does a stronger pound affect a UK importer and exporter? >> Importer: costs fall. Exporter: prices rise abroad, so sales may fall.
@ Management and leadership
Name four leadership styles. >> Autocratic, paternalistic, democratic and laissez-faire.
What does the Tannenbaum Schmidt continuum show? >> A range from the manager deciding alone (tells) to the team having freedom to decide (joins or delegates).
What are the two scales of the Blake Mouton grid? >> Concern for people and concern for production (tasks).
@ Decision making and decision trees
How do you work out expected value? >> Multiply each outcome by its probability, then add the results.
What is net gain on a decision tree? >> Expected value − initial cost
Give two limits of decision trees. >> Probabilities are estimates, and non-financial factors are left out.
@ Marketing objectives
What are the formulas for market share and market growth? >> Market share: sales of the business ÷ total market sales × 100. Growth: change in market size ÷ original size × 100.
Name four marketing objectives. >> Sales volume or value, market share, brand loyalty, and entering a new market.
Can sales rise while market share falls? >> Yes, if the whole market grows faster than the business.
@ Market research and sampling
What is the difference between primary and secondary research? >> Primary: new data collected for your own purpose. Secondary: data that already exists.
What is the difference between quantitative and qualitative data? >> Quantitative: numbers. Qualitative: opinions and reasons.
What does a 95% confidence interval mean? >> If the research were repeated many times, about 95% of such intervals would contain the true value.
@ Market positioning
What does a market map show? >> Where brands sit on two features, such as price and quality. It can show gaps in the market.
Why is a gap on a market map not always a good chance? >> There may be a gap because no one wants that product.
What is competitive advantage? >> Something that makes customers pick a business over its rivals, such as lower cost or a better product, and is hard to copy.
@ Segmentation and targeting
What are the four main ways to segment a market? >> Demographic, geographic, income (or social class), and behavioural.
What is the difference between niche and mass marketing? >> Niche: a small segment with special needs. Mass: the same product for the whole market.
What is one risk of niche marketing? >> Demand is small, so a change in taste or one new rival can hurt badly.
@ The marketing mix (7Ps)
What are the 7Ps? >> Product, price, promotion, place, people, process and physical environment.
What is the difference between price skimming and penetration pricing? >> Skimming: start high, then lower it. Penetration: start low to win market share.
Why must the 7Ps fit together? >> They send one message. A luxury product with a low price or a poor shop confuses customers.
@ Price and income elasticity
How should a business with price inelastic demand change its price to raise revenue? >> Raise it: the fall in quantity is smaller than the rise in price.
What does an income elasticity of 2.5 mean? >> If incomes rise by 1%, demand rises by 2.5%. The product is a luxury.
How can a business make demand less price elastic? >> Build a strong brand, make the product different, and use loyalty schemes.
@ Boston Matrix
What are the four parts of the Boston Matrix? >> Star: high share, high growth. Cash cow: high share, low growth. Question mark: low share, high growth. Dog: low share, low growth.
What is a cash cow used for? >> It brings in cash with little spending, which pays for question marks and stars.
Give one limit of the Boston Matrix. >> It is a snapshot. High share does not always mean high profit, and markets change.
@ Product life cycle
What are the stages of the product life cycle? >> Development, introduction, growth, maturity and decline.
When is cash flow lowest? >> In development and introduction: costs are high and sales are few or none.
Name four extension strategies. >> New features, new packaging, a new market, and a lower price or fresh advertising.
@ Operations objectives
Name five operations objectives. >> Cost, quality, speed, dependability and flexibility. Environmental aims are another.
What is the formula for unit cost? >> Total costs ÷ number of units made
What is the formula for labour productivity? >> Output in a period ÷ number of employees in that period
@ Capacity utilisation
What is the formula for capacity utilisation? >> Actual output ÷ maximum possible output × 100
Why does low capacity utilisation raise unit costs? >> Fixed costs are spread over fewer units.
What are the problems of running at 100%? >> No time for repairs or training, tired staff, and no room for new orders.
@ Lean production
What is lean production? >> Cutting all kinds of waste while keeping or raising quality.
What is just-in-time (JIT)? >> Stock arrives only when it is needed. It cuts storage costs but depends on reliable suppliers.
What is kaizen? >> Small improvements all the time, with ideas from all employees.
@ Quality management
What is the difference between quality control and quality assurance? >> Control: check the finished product. Assurance: build quality into every stage, so faults do not happen.
What is total quality management (TQM)? >> Every employee is responsible for quality, and each stage treats the next as a customer.
Name two benefits and one cost of better quality. >> Benefits: loyal customers and a higher price. Cost: training and better materials.
@ Inventory control
What is buffer inventory? >> Extra stock kept in case of late deliveries or sudden demand.
What is lead time? >> The time between placing an order and receiving it.
How do you work out the re-order level? >> (Average use per day × lead time in days) + buffer inventory
@ Supply chains
What should a business look at when it picks a supplier? >> Price, quality, reliability, flexibility, payment terms and ethics.
What is outsourcing? >> Paying another business to do work that was done in-house.
Give one gain and one risk of using a single supplier. >> Gain: bulk discounts and a close relationship. Risk: production stops if that supplier fails.
@ Financial objectives
What is the difference between cash flow and profit? >> Cash flow: money in and out at the time it moves. Profit: revenue minus costs, even if cash has not been paid yet.
What is the formula for return on investment? >> Profit from the investment ÷ cost of the investment × 100
What are the three levels of profit? >> Gross: revenue − cost of sales. Operating: gross profit − operating expenses. Profit for the year: after interest and tax.
@ Budgets and variances
What is the difference between a favourable and an adverse variance? >> Favourable: better for profit than planned. Adverse: worse for profit.
Costs are lower than budget. Is this favourable? >> Yes. Lower costs mean higher profit. But check that quality did not fall.
What is zero budgeting? >> Every budget starts at zero, and each manager must justify all spending.
@ Cash flow forecasting
What are the formulas for net cash flow and closing balance? >> Net cash flow: inflows − outflows. Closing balance: opening balance + net cash flow.
Name four ways to improve cash flow. >> Get customers to pay sooner, delay payments to suppliers, use an overdraft, or sell and lease back assets.
How can a profitable business run out of cash? >> It sells on credit or buys lots of stock, so cash goes out before it comes in.
@ Break-even analysis
What are the formulas for contribution per unit and break-even output? >> Contribution: selling price − variable cost per unit. Break-even: fixed costs ÷ contribution per unit.
What is the margin of safety? >> Actual output − break-even output
Name two limits of break-even analysis. >> It assumes all output is sold at one price, and that costs rise in straight lines.
@ Profitability ratios
How do you work out a profit margin? >> Profit ÷ revenue × 100. Use gross, operating or net profit as the question asks.
What is the formula for ROCE? >> Operating profit ÷ capital employed × 100, where capital employed = total equity + non-current liabilities.
What are the formulas for gearing and the current ratio? >> Gearing: non-current liabilities ÷ capital employed × 100. Current ratio: current assets ÷ current liabilities.
@ Sources of finance
Name three internal sources of finance. >> Owner's capital, retained profit and sale of assets.
Name six external sources of finance. >> Bank loan, overdraft, share capital, venture capital, leasing and trade credit. Crowdfunding is another.
Give one benefit of a loan and one of share capital. >> Loan: owners keep control. Shares: no interest and nothing to repay.
@ Investment appraisal
How do you work out payback? >> Full years + (amount still to recover ÷ cash flow in the next year × 12 months).
What is the formula for the average rate of return? >> Average yearly profit ÷ initial cost × 100, where average yearly profit = total net profit ÷ number of years.
What does net present value do that payback does not? >> It discounts future cash flows to today's value. A positive NPV means the project is worth doing in money terms.
@ Human resource objectives
Name four human resource objectives. >> Engaged employees, high productivity, low labour turnover, and the right number and skills of staff.
What are the formulas for labour turnover and retention? >> Turnover: staff leaving ÷ average number employed × 100. Retention: staff who stayed the whole period ÷ staff at the start × 100.
What is the difference between hard and soft HRM? >> Hard: staff are a resource to be controlled. Soft: staff are an asset to be developed.
@ Organisational design
What is span of control? >> The number of people who report directly to one manager.
What is the difference between a tall and a flat structure? >> Tall: many layers, narrow spans, more promotion. Flat: few layers, wide spans, faster communication.
What is the difference between centralised and decentralised decisions? >> Centralised: made at head office, so they are consistent. Decentralised: made locally, so they are quicker and suit local customers.
@ Motivation theories
What did Taylor believe motivates workers? >> Money. He used time study and piece rates.
What is Herzberg's two-factor theory? >> Motivators (achievement, recognition, the work itself) raise motivation. Hygiene factors (pay, conditions) only prevent dissatisfaction.
What are the levels of Maslow's hierarchy? >> Physiological, safety, social, esteem and self-actualisation.
@ Workforce planning
What is workforce planning? >> Working out how many staff, and which skills, will be needed in the future, and how to get them.
What is the difference between internal and external recruitment? >> Internal: cheaper, quicker, and motivates staff. External: brings new ideas and a wider choice.
What is the difference between on-the-job and off-the-job training? >> On-the-job: learn while working, cheap. Off-the-job: learn away from the work, costs more but brings new ideas.
@ Employer-employee relations
What is collective bargaining? >> A trade union negotiates pay and conditions with the employer for all its members.
What does ACAS do? >> It helps to prevent and settle disputes, through advice, conciliation and arbitration.
What is the difference between conciliation and arbitration? >> Conciliation: a third party helps both sides to agree. Arbitration: a third party makes the decision.
@ Corporate strategy
What is the difference between strategy and tactics? >> Strategy: a long-term plan to reach objectives. Tactics: short-term actions to carry it out.
What are core competences? >> Things a business does better than its rivals that are hard to copy and useful in many markets.
What does Porter mean by "stuck in the middle"? >> A business with neither the lowest cost nor a clear difference, so it has no competitive advantage.
@ Ansoff's matrix
What are the four strategies in Ansoff's matrix? >> Market penetration, product development, market development and diversification.
Which Ansoff strategy has the most risk, and why? >> Diversification: both the product and the market are new.
What is the difference between product and market development? >> Product: a new product in an existing market. Market: an existing product in a new market.
@ Porter's generic strategies
What are Porter's generic strategies? >> Cost leadership, differentiation and focus (cost focus or differentiation focus).
What must be true for differentiation to pay? >> The extra price customers pay must be more than the extra cost of being different.
What is the risk of cost leadership? >> A rival with a larger scale or new technology can become cheaper, and then little is left to attract customers.
@ Porter's five forces
What are Porter's five forces? >> Rivalry, threat of new entrants, threat of substitutes, power of buyers and power of suppliers.
When do buyers have strong power? >> When there are few large buyers, products are alike, and changing supplier is cheap.
How can a business weaken the threat of new entrants? >> Build brand loyalty, use economies of scale, get patents, and control distribution.
@ SWOT and PESTLE
What is the difference between the parts of SWOT? >> Strengths and weaknesses are internal. Opportunities and threats are external.
What does PESTLE stand for? >> Political, Economic, Social, Technological, Legal, Environmental.
Name one limit of a SWOT analysis. >> It lists factors but does not rank them, and it goes out of date quickly.
@ Growth: organic and inorganic
What is the difference between organic and inorganic growth? >> Organic: from the firm's own resources. Inorganic: by merger or takeover.
Give one gain and one drawback of organic growth. >> Gain: less risk, and the culture stays. Drawback: slow, so rivals may get ahead.
What is overtrading? >> Growing too fast without enough working capital, so the business runs out of cash.
@ Mergers and takeovers
What is the difference between a merger and a takeover? >> Merger: two firms agree to join. Takeover: one buys more than 50% of the other's shares, which may be hostile.
What is synergy? >> The joined business is worth more than the two parts alone, for example through shared costs.
Name three reasons why takeovers fail. >> Clash of cultures, paying too much, and losing key staff.
@ Change management
What are Lewin's three steps of change? >> Unfreeze, change and refreeze.
What are Kotter and Schlesinger's four reasons for resisting change? >> Self-interest, misunderstanding and lack of trust, different views of the situation, and low tolerance for change.
Name four ways to overcome resistance. >> Communication, involving staff, support and training, and negotiation. Force is the last resort.
@ Organisational culture
What are Handy's four cultures? >> Power, role, task and person.
What are three signs of a strong culture? >> Shared values, loyal staff, and behaviour that is the same without many rules.
Why is culture hard to change? >> It is built from habits and beliefs over years, and staff may fear losing status.
@ Risk and contingency planning
What is contingency planning? >> Preparing for events that are unlikely but would do serious harm, such as a fire or cyber attack.
What are three ways to reduce risk? >> Insurance, more than one supplier, and backups of data. A wider range of products also helps.
What is the argument against contingency planning? >> It costs time and money, and the event may never happen.
@ Globalisation and multinationals
What is a multinational company? >> A business with operations, such as factories or shops, in more than one country.
Name four reasons for a business to operate abroad. >> Lower costs, new customers, avoiding trade barriers, and nearness to raw materials.
Name one benefit and one drawback for the host country. >> Benefit: jobs and skills. Drawback: profits go abroad, and local firms may close.
@ International trade
What is the difference between a tariff and a quota? >> Tariff: a tax on imports. Quota: a limit on the quantity of imports.
What is the difference between offshoring and outsourcing? >> Offshoring: moving work abroad, even inside the same firm. Outsourcing: paying another firm to do it, at home or abroad.
What is glocalisation? >> A global brand that changes parts of its product for each local market.
@ Corporate social responsibility
What is corporate social responsibility (CSR)? >> A business takes responsibility for its effects on society and the environment, beyond what the law requires.
What are the levels of Carroll's CSR pyramid? >> Economic, legal, ethical and philanthropic, from the bottom up.
What is the difference between the shareholder and stakeholder views? >> Shareholder: the main duty is profit for owners. Stakeholder: the business should balance the needs of all groups.
@ Digital technology
What is big data (data mining) used for? >> Finding patterns in customer behaviour, so offers, stock and prices can be planned better.
What is e-commerce, and what is one gain and one problem? >> Selling online. Gain: a wide market at low cost. Problem: easy price comparison and many returns.
What is enterprise resource planning (ERP)? >> One software system that links stock, orders, finance and staff data across the business.
@ Innovation and R&D
What is the difference between invention and innovation? >> Invention: a new idea or product. Innovation: turning it into something that sells or works better.
What does a patent do? >> It stops others from copying an invention for up to 20 years.
What are the risks of spending on R&D? >> It is costly, takes years, and many ideas never reach the market.
`;
  const PSY = r`
@ Conformity
What are the three types of conformity? >> Compliance: agree in public only. Identification: agree because you value the group. Internalisation: truly accept the view.
What are normative and informational social influence? >> Normative: conform to be liked. Informational: conform because you think others are right.
What did Asch find, and which three variables did he change? >> People conformed on about a third of the critical trials. Variables: group size, unanimity and task difficulty.
@ Obedience (Milgram)
What did Milgram's baseline study find? >> All participants went to 300 volts, and 65% went to the full 450 volts.
Which three situational variables lowered obedience? >> Less proximity to the experimenter (or more to the learner), a run-down location, and no uniform.
What is the agentic state? >> Feeling no responsibility for your actions because you act for an authority figure. The opposite is the autonomous state.
@ Minority influence
What three things make a minority persuasive? >> Consistency, commitment and flexibility.
What did Moscovici's blue-green slide study find? >> A consistent minority got wrong answers on about 8% of trials. An inconsistent one got about 1%.
What is the snowball effect? >> More and more people change to the minority view until it becomes the majority view.
@ Social change
What are the steps from minority influence to social change? >> Drawing attention, consistency, deeper processing, augmentation (taking risks), snowball effect, and social cryptomnesia.
What is social cryptomnesia? >> People remember that change happened, but not how it came about.
How can conformity research be used to bring about change? >> Tell people what most others do, such as "most people recycle". This uses normative social influence.
@ Multi-store model of memory
How do the three memory stores differ in capacity and duration? >> Sensory: very large, under about half a second. Short-term: 7 ± 2 items, up to about 18-30 seconds. Long-term: possibly unlimited, up to a lifetime.
How is information coded in short-term and long-term memory? >> Short-term: mainly by sound (acoustic). Long-term: mainly by meaning (semantic). Baddeley studied this.
How does the case of HM support the model? >> He could not form new long-term memories, but his short-term memory was nearly normal. So the stores are separate.
@ Working memory model
What are the four parts of the working memory model? >> Central executive, phonological loop, visuo-spatial sketchpad and episodic buffer.
What are the two parts of the phonological loop? >> The phonological store (inner ear) and the articulatory process (inner voice).
What do dual-task studies show? >> Two visual tasks at once are harder than one visual and one verbal task, so there are separate systems.
@ Explanations for forgetting
What is the difference between proactive and retroactive interference? >> Proactive: old memories disrupt new ones. Retroactive: new memories disrupt old ones.
What is the encoding specificity principle? >> A cue helps recall if it was there when we learned and is there again at recall (Tulving).
What did Godden and Baddeley find with divers? >> Recall was about 40% lower when the place of learning (land or water) did not match the place of recall.
@ Eyewitness testimony
What did Loftus and Palmer find? >> The verb in the question changed speed estimates: "smashed" gave the highest and "contacted" the lowest.
What is post-event discussion? >> Witnesses talk to each other, so their memories get mixed (contamination) or they copy each other (conformity).
How can anxiety affect recall? >> It can harm it, as in the weapon focus effect, or improve it, as with real shooting witnesses (Yuille and Cutshall).
@ Cognitive interview
What are the four parts of the cognitive interview? >> Report everything, reinstate the context, reverse the order, and change perspective.
Why does changing the order help? >> It stops people from filling gaps with what they expect (schemas), and makes lying harder.
Give one strength and one limit of the cognitive interview. >> Strength: more correct details than a standard interview. Limit: it takes time and training, and also brings out more wrong details.
@ Attachment: caregiver-infant interactions
What is the difference between reciprocity and interactional synchrony? >> Reciprocity: taking turns, each responds to the other. Synchrony: mirroring each other at the same time.
What are Schaffer's four stages of attachment? >> Asocial, indiscriminate, specific and multiple attachments.
Why are filmed studies of babies useful? >> Tiny movements can be checked again by other researchers, which raises reliability. But we cannot be sure what a movement means.
@ Animal studies of attachment
What did Lorenz find? >> Goslings that hatched near him followed him (imprinting), but only within a critical period of a few hours.
What did Harlow find with baby monkeys? >> They clung to the cloth mother even when the wire mother had the milk. Contact comfort matters more than food.
Name two problems with animal studies of attachment. >> Harlow's caused lasting harm, and birds or monkeys may not tell us about humans.
@ Explanations of attachment
How does learning theory explain attachment? >> "Cupboard love": the baby links the caregiver with food (classical conditioning). Crying is rewarded with comfort (operant).
Name four key ideas in Bowlby's theory. >> Monotropy, critical (sensitive) period, social releasers, and the internal working model.
What is an internal working model? >> A mental picture of relationships, built from the first attachment. It shapes later relationships.
@ Strange Situation
What behaviours did Ainsworth measure? >> Closeness to the caregiver, exploring (secure base), stranger anxiety, separation anxiety, and response to reunion.
What are the three attachment types? >> Type B secure (about 60-75%), Type A insecure-avoidant (about 20-25%) and Type C insecure-resistant (about 3%).
What did van IJzendoorn and Kroonenberg find? >> Secure was the most common type in every country. Differences within a country were bigger than between countries.
@ Maternal deprivation
What is the difference between separation and deprivation? >> Separation: a short time apart. Deprivation: long loss of emotional care, which causes harm.
What did Bowlby's 44 thieves study find? >> 14 of the 44 thieves were affectionless psychopaths, and 12 of those 14 had long early separations.
What did studies of Romanian orphans show? >> Children adopted before 6 months recovered best. Later adoption was linked to disinhibited attachment and lower IQ.
@ Definitions of abnormality
What are the four definitions of abnormality? >> Statistical infrequency, deviation from social norms, failure to function adequately, and deviation from ideal mental health.
Give one limit of statistical infrequency. >> Some rare things are good, such as a very high IQ.
Why is deviation from social norms a problem across cultures? >> Norms differ between cultures and times, so the same behaviour may be normal in one place and not in another.
@ Phobias
What are the three kinds of phobia symptoms? >> Behavioural: panic, avoidance, endurance. Emotional: anxiety, fear. Cognitive: focus on the object, irrational beliefs.
What does the two-process model say? >> Classical conditioning starts a phobia. Operant conditioning keeps it going, because avoidance takes away fear (negative reinforcement).
Give one limit of the two-process model. >> Not all phobias follow a bad experience. We may be prepared by evolution to fear snakes or the dark.
@ Depression
What is Beck's negative triad? >> Negative views of the self, the world and the future.
What does Ellis's ABC model stand for? >> Activating event, Belief, Consequence. An irrational belief, not the event, causes the feeling.
Name one behavioural, emotional and cognitive sign of depression. >> Behavioural: change in sleep. Emotional: low mood. Cognitive: poor concentration.
@ OCD
What is the difference between obsessions and compulsions? >> Obsessions: thoughts that keep coming back. Compulsions: repeated actions to reduce the anxiety.
What is the genetic explanation of OCD? >> Many genes each add a little risk (polygenic). Candidate genes, such as SERT, affect serotonin.
What is the neural explanation of OCD? >> Low serotonin, and problems in the frontal lobes and basal ganglia (decision making).
@ Treating phobias
What are the three steps of systematic desensitisation? >> Make an anxiety hierarchy, learn to relax, then face each step while relaxed.
How does flooding work? >> The person faces the feared object at once, with no escape. Fear fades (extinction) as nothing bad happens.
Why is systematic desensitisation often preferred to flooding? >> It is less traumatic, so fewer people drop out, and it suits more people.
@ Treating depression
What does CBT aim to do in depression? >> Find negative or irrational thoughts, challenge them, and change behaviour.
What is homework in CBT? >> Tasks to test beliefs, such as recording events that went well ("patient as scientist").
Give one strength and one limit of CBT for depression. >> Strength: about as effective as drugs, and best combined. Limit: people with severe depression may lack the energy to take part.
@ Treating OCD
How do SSRIs work? >> They block the reuptake of serotonin, so it stays longer in the synapse and keeps stimulating the next neuron.
Name one strength and one limit of drugs for OCD. >> Strength: cheap and easy to take. Limit: side effects, and symptoms may return when they stop.
What can be tried if SSRIs do not work after a few months? >> A higher dose, combining with CBT, or another drug such as a tricyclic (clomipramine) or an SNRI.
@ Origins of psychology
Who opened the first psychology laboratory, and when? >> Wilhelm Wundt, in Leipzig in 1879.
What is introspection? >> Trained people report their own thoughts, images and feelings in response to a stimulus.
Why did behaviourists reject introspection? >> Private thoughts cannot be checked by others. They said psychology should study behaviour that can be seen and measured.
@ Learning approaches
What happens in classical conditioning? >> A neutral stimulus is paired with an unconditioned stimulus until it alone produces the response (Pavlov's dogs).
What is the difference between negative reinforcement and punishment? >> Negative reinforcement removes something unpleasant, so behaviour increases. Punishment makes behaviour less likely.
What are the four mediational processes in social learning theory? >> Attention, retention, motor reproduction and motivation.
@ Cognitive approach
What is a schema? >> A package of ideas and information built from experience, which helps us to make sense of the world quickly.
What is inference in the cognitive approach? >> Drawing conclusions about mental processes, which cannot be seen, from behaviour.
What is cognitive neuroscience? >> The study of how brain structures affect mental processes, often using scans.
@ Biological approach
What is the difference between genotype and phenotype? >> Genotype: the genes a person has. Phenotype: how they show, after the effect of the environment.
How do twin studies test for genetic causes? >> They compare concordance rates. If identical (MZ) twins are more alike than non-identical (DZ) twins, genes play a part.
How does evolution explain behaviour? >> Behaviour that helps survival or reproduction is passed on by natural selection.
@ Psychodynamic approach
What are the id, ego and superego? >> Id: wants pleasure now. Ego: works with reality. Superego: right and wrong.
Name three defence mechanisms. >> Repression: pushing a memory out of mind. Denial: refusing to accept reality. Displacement: moving feelings to a safer target.
What are Freud's psychosexual stages in order? >> Oral, anal, phallic, latency and genital.
@ Humanistic psychology
What is self-actualisation? >> The wish to reach your full potential, at the top of Maslow's hierarchy.
What does Rogers mean by congruence? >> The self and the ideal self are close to each other.
What are conditions of worth, and what is the answer to them? >> Love that depends on behaviour. The answer is unconditional positive regard.
@ The nervous system and neurons
What are the parts of the nervous system? >> Central (brain and spinal cord) and peripheral. The peripheral part has somatic and autonomic systems; the autonomic has sympathetic and parasympathetic branches.
What do the three types of neuron do? >> Sensory: carry messages to the CNS. Relay: connect neurons. Motor: carry messages to muscles and glands.
What happens at a synapse? >> An impulse makes vesicles release neurotransmitter. It crosses the gap, binds to receptors, and then is taken back up or broken down.
@ The endocrine system
Why is the pituitary called the master gland? >> Its hormones control the release of hormones from many other glands.
What happens in the fight or flight response? >> The hypothalamus triggers the sympathetic system, the adrenal medulla releases adrenaline, and heart rate and breathing rise.
Which system brings the body back to rest? >> The parasympathetic system ("rest and digest").
@ Localisation of function
Where are Broca's and Wernicke's areas, and what do they do? >> Both usually in the left hemisphere. Broca's (frontal lobe): producing speech. Wernicke's (temporal lobe): understanding language.
What do the motor and somatosensory areas do? >> Motor (back of the frontal lobe): movement. Somatosensory (front of the parietal lobe): touch and other senses from the skin.
How does Lashley's work go against localisation? >> Rats' learning depended on how much cortex was removed, not where. Learning seems to be spread over the brain.
@ Hemispheric lateralisation
What did Sperry's split-brain patients do with a word shown to the left visual field? >> They could not say it, as it went to the right hemisphere. They could pick out the object with the left hand.
What does contralateral mean? >> The left side of the brain controls the right side of the body, and the other way round.
Give one strength and one limit of split-brain research. >> Strength: highly controlled procedures. Limit: a small number of patients, who had epilepsy.
@ Plasticity
What is brain plasticity? >> The brain changes and forms new connections because of learning and experience. Synaptic pruning removes unused ones.
What did Maguire find in London taxi drivers? >> More grey matter in the posterior hippocampus, and more so the longer they had driven.
What helps functional recovery after brain damage? >> Axonal sprouting, new blood vessels, and similar areas on the other side taking over.
@ Ways of studying the brain
Compare the resolution of fMRI and EEG. >> fMRI: good spatial (1-2 mm), poor temporal. EEG: good temporal (milliseconds), poor spatial.
What is the difference between an EEG and an ERP? >> EEG: overall electrical activity. ERP: the response to one stimulus, found by averaging many trials.
Give one limit of post-mortem studies. >> Cause is not clear: damage may come from the disease, drugs or time after death.
@ Biological rhythms
What are circadian, ultradian and infradian rhythms? >> Circadian: about 24 hours (sleep-wake). Ultradian: less than 24 hours (sleep stages). Infradian: more than 24 hours (menstrual cycle).
What is the difference between an endogenous pacemaker and an exogenous zeitgeber? >> Pacemaker: inside the body, such as the SCN. Zeitgeber: outside, such as light.
What did Siffre's cave study show? >> Without daylight, his body clock ran a little over 24 hours, so there is an internal rhythm that light resets.
@ Research methods
What is the difference between a directional and a non-directional hypothesis? >> Directional: says which way the difference goes. Non-directional: only says there will be a difference.
What is the difference between reliability and validity? >> Reliability: results are consistent. Validity: it measures what it claims to measure.
What is an extraneous variable, and when is it a confounding variable? >> Extraneous: any other variable that could affect the DV. Confounding: one that changes along with the IV.
@ Experimental design
What are the three experimental designs? >> Independent groups, repeated measures and matched pairs.
What are order effects, and how are they controlled? >> Practice or tiredness from doing both conditions. Control them with counterbalancing (half do AB, half BA).
What is the main weakness of independent groups? >> Differences between the people in each group may affect the results. Random allocation helps.
@ Sampling
How do you take a random sample? >> List everyone in the target population, give each a number, then pick with a random number generator or a hat.
How does a stratified sample work? >> Find the strata and their share of the population, then pick randomly from each in the same proportions.
Why are volunteer samples often biased? >> People who volunteer may be more helpful or more interested than others.
@ Ethics in research
What are the main ethical issues in research? >> Informed consent, deception, protection from harm, and privacy and confidentiality. The right to withdraw also matters.
What happens in a debrief? >> Participants are told the true aim, can ask questions, can withdraw their data, and are offered support.
What is presumptive consent? >> Asking a similar group if the study would be acceptable, and assuming the participants would agree too.
@ Data handling and statistics
When is the median better than the mean? >> When there are extreme scores, because the median is not affected by them.
What does a large standard deviation show? >> Scores are spread out around the mean, so people varied a lot.
How do mean, median and mode sit in a positive skew? >> The tail is on the right: mode, then median, then mean (highest).
@ Statistical tests
Which three questions choose a statistical test? >> Difference or correlation? Related or unrelated design? Level of data: nominal, ordinal or interval?
Which tests are used for nominal data? >> Chi-squared for unrelated groups or association, and the sign test for related designs.
What are Type I and Type II errors? >> Type I: rejecting a true null hypothesis (false positive). Type II: keeping a false null hypothesis (false negative).
@ Issues and debates
What is the difference between alpha bias and beta bias? >> Alpha: exaggerates differences between men and women. Beta: ignores or underrates them.
What is the difference between hard and soft determinism? >> Hard: all behaviour has causes we cannot control. Soft: behaviour has causes, but we still have some choice.
What is the difference between idiographic and nomothetic approaches? >> Idiographic: study one person in depth. Nomothetic: study many people to find general laws.
@ Gender
What is androgyny, and how did Bem measure it? >> Having both masculine and feminine traits. The Bem Sex Role Inventory rates people on masculine, feminine and neutral items.
What are Kohlberg's stages of gender development? >> Gender identity (about 2), gender stability (about 4) and gender constancy (about 6).
What are the chromosome patterns in Klinefelter's and Turner's syndromes? >> Klinefelter's: XXY. Turner's: XO (one X only).
@ Cognition and development
What is the difference between assimilation and accommodation? >> Assimilation: fit new information into a schema. Accommodation: change a schema or make a new one.
What are Piaget's four stages? >> Sensorimotor (0-2), pre-operational (2-7), concrete operational (7-11) and formal operational (11+).
What is Vygotsky's zone of proximal development? >> The gap between what a child can do alone and what they can do with help. The help is called scaffolding.
@ Schizophrenia
What are positive and negative symptoms? >> Positive: added experiences, such as hallucinations and delusions. Negative: loss of abilities, such as speech poverty and avolition.
What does the dopamine hypothesis say? >> High dopamine in subcortical areas is linked to positive symptoms. Low dopamine in the prefrontal cortex is linked to negative ones.
What is the difference between typical and atypical antipsychotics? >> Typical (chlorpromazine): block dopamine. Atypical (clozapine): act on serotonin too, and may help negative symptoms.
@ Eating behaviour
What is neophobia? >> Avoiding new foods. In our past it protected against poison.
What do ghrelin and leptin do? >> Ghrelin: from the stomach, signals hunger. Leptin: from fat cells, signals fullness.
What do family systems theories say about anorexia? >> Enmeshed, controlling families make it hard to be independent, so not eating becomes a way to gain control.
@ Stress
What are the three stages of the general adaptation syndrome? >> Alarm, resistance and exhaustion.
What is the difference between the SAM and HPA pathways? >> SAM: quick, adrenaline. HPA: slower and longer, cortisol.
What are the three Cs of the hardy personality? >> Commitment, challenge and control.
@ Aggression
What role do the limbic system and serotonin play in aggression? >> A more reactive amygdala is linked to more aggression. Low serotonin weakens self-control.
What is the frustration-aggression hypothesis? >> Frustration builds when a goal is blocked, and leads to aggression, which may be moved to a safer target.
What is deindividuation? >> Losing a sense of self in a crowd or when anonymous, so people are less held back.
@ Forensic psychology
What is the difference between top-down and bottom-up profiling? >> Top-down (US): fit the crime to types, organised or disorganised. Bottom-up (UK): build the profile from data.
What is Eysenck's theory of the criminal personality? >> High extraversion, neuroticism and psychoticism, with a biological basis. Such people are harder to condition.
Name four ways of dealing with offending. >> Custodial sentencing, behaviour modification (tokens), anger management and restorative justice.
@ Addiction
What is the difference between tolerance and withdrawal? >> Tolerance: needing more for the same effect. Withdrawal: bad symptoms when you stop.
How does nicotine act on the brain? >> It binds to nicotinic receptors and leads to dopamine release in the nucleus accumbens, which feels good.
What are the stages of Prochaska's model? >> Precontemplation, contemplation, preparation, action, maintenance and termination.
@ Relationships
What does social exchange theory say? >> People stay if rewards are greater than costs, judged against past experience (CL) and other options (CLalt).
What are the three things that give commitment in Rusbult's model? >> Satisfaction, comparison with alternatives, and investment size.
What are the levels of parasocial relationships? >> Entertainment-social, intense-personal and borderline pathological.
`;
  const MATHS = r`
@ Pure Year 1 Ch 1: Algebraic expressions
What are \(a^{-n}\) and \(a^{\frac{m}{n}}\)? >> \(a^{-n} = \frac{1}{a^n}\) and \(a^{\frac{m}{n}} = \sqrt[n]{a^m} = (\sqrt[n]{a})^m\)
How do you rationalise \(\frac{1}{a + \sqrt{b}}\)? >> Multiply top and bottom by \(a - \sqrt{b}\). The bottom becomes \(a^2 - b\).
How do you factorise \(x^2 - y^2\)? >> \((x + y)(x - y)\)
@ Pure Year 1 Ch 2: Quadratics
What is the discriminant, and what does it tell you? >> \(b^2 - 4ac\). Positive: two different real roots. Zero: equal roots. Negative: no real roots.
How do you complete the square for \(x^2 + bx\)? >> \(\left(x + \frac{b}{2}\right)^2 - \left(\frac{b}{2}\right)^2\)
Where is the turning point of \(y = a(x + p)^2 + q\)? >> \((-p, q)\)
@ Pure Year 1 Ch 3: Equations and inequalities
How do you solve \(x^2 - 5x + 6 > 0\)? >> Find the roots, 2 and 3, and sketch. The curve is above the axis outside them: \(x < 2\) or \(x > 3\).
What must you do if you multiply an inequality by a negative number? >> Turn the inequality sign round.
How do you solve one linear and one quadratic equation together? >> Make \(x\) or \(y\) the subject of the linear one, and put it into the quadratic one. Give answers in pairs.
@ Pure Year 1 Ch 4: Graphs and transformations
How does \(y = f(x + a)\) move the graph? >> \(a\) units to the left for positive \(a\): the vector \(\binom{-a}{0}\).
What does \(y = f(ax)\) do to the graph? >> A stretch parallel to the \(x\)-axis, scale factor \(\frac{1}{a}\).
What do \(y = -f(x)\) and \(y = f(-x)\) do? >> \(-f(x)\): reflects in the \(x\)-axis. \(f(-x)\): reflects in the \(y\)-axis.
@ Pure Year 1 Ch 5: Straight line graphs
What is the equation of a line with gradient \(m\) through \((x_1, y_1)\)? >> \(y - y_1 = m(x - x_1)\)
What is the link between gradients of perpendicular lines? >> \(m_1 m_2 = -1\), so the gradient is the negative reciprocal.
What are the formulas for the distance and midpoint of two points? >> Distance: \(\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}\). Midpoint: \(\left(\frac{x_1 + x_2}{2}, \frac{y_1 + y_2}{2}\right)\).
@ Pure Year 1 Ch 6: Circles
What are the centre and radius of \((x - a)^2 + (y - b)^2 = r^2\)? >> Centre \((a, b)\), radius \(r\)
How do you find a tangent to a circle at a point? >> Find the gradient of the radius to that point. The tangent is perpendicular to it.
What do you know about the perpendicular bisector of a chord? >> It passes through the centre of the circle.
@ Pure Year 1 Ch 7: Algebraic methods
What does the factor theorem say? >> If \(f(p) = 0\), then \((x - p)\) is a factor of \(f(x)\). It works the other way round too.
What is a proof by exhaustion? >> Split the statement into all possible cases and prove each one.
How do you disprove a statement? >> Give one counter-example, and show clearly why it fails.
@ Pure Year 1 Ch 8: The binomial expansion
What is the general term of \((a + b)^n\)? >> \(\binom{n}{r} a^{n-r} b^r\)
What is \(\binom{n}{r}\)? >> \(\frac{n!}{r!(n - r)!}\)
What is the most common slip when you expand \((2 + 3x)^5\)? >> Forgetting to raise the 3 to the power too: use \((3x)^2 = 9x^2\), not \(3x^2\).
@ Pure Year 1 Ch 9: Trigonometric ratios
What is the cosine rule for a side? >> \(a^2 = b^2 + c^2 - 2bc\cos A\)
What is the sine rule? >> \(\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}\). There may be two possible angles: \(\theta\) and \(180^\circ - \theta\).
What is the area of a triangle with two sides and the angle between them? >> \(\frac{1}{2}ab\sin C\)
@ Pure Year 1 Ch 10: Trigonometric identities and equations
What are the two main identities? >> \(\sin^2\theta + \cos^2\theta = 1\) and \(\tan\theta = \frac{\sin\theta}{\cos\theta}\)
What are the other solutions for sin, cos and tan? >> \(\sin\): \(180^\circ - \theta\). \(\cos\): \(360^\circ - \theta\). \(\tan\): \(180^\circ + \theta\). Then add or subtract full turns (180° for tan).
Why must you not divide an equation by \(\sin\theta\)? >> You lose the solutions where \(\sin\theta = 0\). Factorise instead.
@ Pure Year 1 Ch 11: Vectors
What is the magnitude of \(a\mathbf{i} + b\mathbf{j}\)? >> \(\sqrt{a^2 + b^2}\)
How do you write \(\overrightarrow{AB}\) with position vectors? >> \(\mathbf{b} - \mathbf{a}\)
How do you show that A, B and C are in a straight line? >> Show that \(\overrightarrow{AB}\) is a multiple of \(\overrightarrow{BC}\), and say that they share the point B.
@ Pure Year 1 Ch 12: Differentiation
What is the definition of \(f'(x)\) from first principles? >> \(\displaystyle\lim_{h \to 0} \frac{f(x + h) - f(x)}{h}\)
How do you find and check a stationary point? >> Solve \(\frac{dy}{dx} = 0\). If \(\frac{d^2y}{dx^2} > 0\) it is a minimum; if \(< 0\), a maximum.
What is the gradient of a normal? >> \(-1 \div \frac{dy}{dx}\) at that point
@ Pure Year 1 Ch 13: Integration
What is \(\int x^n \, dx\)? >> \(\frac{x^{n+1}}{n+1} + c\), for \(n \neq -1\)
How do you find the area under a curve that goes below the \(x\)-axis? >> Split it at the roots. Work out each part, make negative parts positive, then add.
How do you find the area between a curve and a line? >> Find where they meet, then integrate (top − bottom) between those points.
@ Pure Year 1 Ch 14: Exponentials and logarithms
What are the three laws of logs? >> \(\log a + \log b = \log ab\), \(\log a - \log b = \log\frac{a}{b}\), \(k\log a = \log a^k\)
How do you solve \(a^x = b\)? >> Take logs: \(x = \frac{\ln b}{\ln a}\)
For \(y = ax^n\), what do you plot to get a straight line? >> \(\log y\) against \(\log x\). The gradient is \(n\) and the intercept is \(\log a\).
@ Pure Year 2 Ch 1: Algebraic methods
How do you start a proof by contradiction? >> Assume the opposite is true, then reach something impossible.
What form do partial fractions take with a repeated factor \((x - a)^2\)? >> \(\frac{A}{x - a} + \frac{B}{(x - a)^2}\)
What must you do first if a fraction is improper? >> Divide, so you have a polynomial plus a proper fraction.
@ Pure Year 2 Ch 2: Functions and graphs
When does a function have an inverse? >> When it is one-to-one. Restrict the domain if it is not.
How are the domain and range of \(f^{-1}\) linked to \(f\)? >> They swap. The graph is reflected in \(y = x\).
How do you draw \(y = |f(x)|\) and \(y = f(|x|)\)? >> \(|f(x)|\): reflect the parts below the \(x\)-axis. \(f(|x|)\): keep the right side and reflect it in the \(y\)-axis.
@ Pure Year 2 Ch 3: Sequences and series
What are the \(n\)th term and sum of an arithmetic series? >> \(u_n = a + (n - 1)d\) and \(S_n = \frac{n}{2}(2a + (n - 1)d)\)
What are the \(n\)th term and sum of a geometric series? >> \(u_n = ar^{n-1}\) and \(S_n = \frac{a(1 - r^n)}{1 - r}\)
When does a geometric series have a sum to infinity? >> When \(|r| < 1\). Then \(S_\infty = \frac{a}{1 - r}\).
@ Pure Year 2 Ch 4: Binomial expansion
What are the first terms of \((1 + x)^n\) for any \(n\)? >> \(1 + nx + \frac{n(n-1)}{2!}x^2 + \frac{n(n-1)(n-2)}{3!}x^3 + \ldots\)
When is the expansion of \((1 + bx)^n\) valid, if \(n\) is not a positive whole number? >> When \(|bx| < 1\), so \(|x| < \frac{1}{|b|}\)
What do you do first with \((4 + x)^{\frac{1}{2}}\)? >> Take out 4: \(4^{\frac{1}{2}}\left(1 + \frac{x}{4}\right)^{\frac{1}{2}} = 2\left(1 + \frac{x}{4}\right)^{\frac{1}{2}}\)
@ Pure Year 2 Ch 5: Radians
What are the formulas for arc length and sector area in radians? >> \(l = r\theta\) and \(A = \frac{1}{2}r^2\theta\)
What is the area of a segment? >> \(\frac{1}{2}r^2(\theta - \sin\theta)\)
What are the small angle approximations? >> \(\sin\theta \approx \theta\), \(\tan\theta \approx \theta\), \(\cos\theta \approx 1 - \frac{\theta^2}{2}\), with \(\theta\) in radians
@ Pure Year 2 Ch 6: Trigonometric functions
What are sec, cosec and cot? >> \(\sec x = \frac{1}{\cos x}\), \(\csc x = \frac{1}{\sin x}\), \(\cot x = \frac{1}{\tan x}\)
Which two identities use sec, cosec and cot? >> \(1 + \tan^2 x = \sec^2 x\) and \(1 + \cot^2 x = \csc^2 x\)
What is the range of \(\arcsin x\) and of \(\arccos x\)? >> \(\arcsin\): \(-\frac{\pi}{2}\) to \(\frac{\pi}{2}\). \(\arccos\): \(0\) to \(\pi\).
@ Pure Year 2 Ch 7: Trigonometry and modelling
What are \(\sin(A + B)\) and \(\cos(A + B)\)? >> \(\sin A\cos B + \cos A\sin B\), and \(\cos A\cos B - \sin A\sin B\)
What are the double angle formulas? >> \(\sin 2A = 2\sin A\cos A\). \(\cos 2A = \cos^2 A - \sin^2 A = 2\cos^2 A - 1 = 1 - 2\sin^2 A\).
In \(a\cos\theta + b\sin\theta = R\cos(\theta - \alpha)\), what are \(R\) and \(\alpha\)? >> \(R = \sqrt{a^2 + b^2}\) and \(\tan\alpha = \frac{b}{a}\)
@ Pure Year 2 Ch 8: Parametric equations
How do you find a Cartesian equation when \(x\) and \(y\) use sin and cos? >> Make \(\sin t\) and \(\cos t\) the subjects, then use \(\sin^2 t + \cos^2 t = 1\).
How do you find where a parametric curve crosses the \(x\)-axis? >> Solve \(y = 0\) for \(t\), then put \(t\) into \(x\).
For \(x = p(t)\), \(y = q(t)\), what gives the domain of the Cartesian function? >> The range of \(p(t)\). The range of \(q(t)\) gives its range.
@ Pure Year 2 Ch 9: Differentiation
What are the product and quotient rules? >> \((uv)' = u'v + uv'\) and \(\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}\)
What is \(\frac{dy}{dx}\) for parametric equations? >> \(\frac{dy}{dt} \div \frac{dx}{dt}\)
How do you differentiate \(y^2\) and \(xy\) with respect to \(x\)? >> \(2y\frac{dy}{dx}\), and \(x\frac{dy}{dx} + y\)
@ Pure Year 2 Ch 10: Numerical methods
How do you show that a root lies between \(a\) and \(b\)? >> Show that \(f(a)\) and \(f(b)\) have different signs, and say that \(f\) is continuous there.
What is the Newton-Raphson formula? >> \(x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}\)
When does Newton-Raphson fail? >> When \(f'(x_n) = 0\), or when the start is near a turning point, so the tangent meets the axis far away.
@ Pure Year 2 Ch 11: Integration
What is the formula for integration by parts? >> \(\int u\frac{dv}{dx}\,dx = uv - \int v\frac{du}{dx}\,dx\)
What is \(\int \frac{f'(x)}{f(x)}\,dx\)? >> \(\ln|f(x)| + c\)
What is the trapezium rule? >> \(\frac{h}{2}\left[y_0 + 2(y_1 + \ldots + y_{n-1}) + y_n\right]\)
@ Pure Year 2 Ch 12: Vectors
What is the distance from the origin to \((x, y, z)\)? >> \(\sqrt{x^2 + y^2 + z^2}\)
What is the angle between \(\mathbf{a} = x\mathbf{i} + y\mathbf{j} + z\mathbf{k}\) and the \(x\)-axis? >> \(\cos\theta_x = \frac{x}{|\mathbf{a}|}\)
How do you find a unit vector in the direction of \(\mathbf{a}\)? >> \(\frac{\mathbf{a}}{|\mathbf{a}|}\)
@ Stats & Mech Year 1 Ch 1: Data collection
What is the difference between a census and a sample? >> Census: every member of the population. Sample: some of them, so it is quicker and cheaper but may be biased.
How do you take a systematic sample of 20 from 400? >> \(400 \div 20 = 20\). Pick a random start from 1 to 20, then take every 20th.
What does "tr" mean in the large data set, and how do you use it? >> A trace: less than 0.05 mm of rain. Treat it as 0 in calculations.
@ Stats & Mech Year 1 Ch 2: Measures of location and spread
What is the formula for variance? >> \(\frac{\sum x^2}{n} - \left(\frac{\sum x}{n}\right)^2\). The standard deviation is its square root.
If \(y = \frac{x - a}{b}\), how do you get the mean and standard deviation of \(x\)? >> \(\bar{x} = b\bar{y} + a\) and \(\sigma_x = b\sigma_y\) (for \(b > 0\)). Adding does not change the spread.
How does linear interpolation find a median? >> It assumes the data are spread evenly in the class: lower bound + (how far into the class ÷ class frequency) × class width.
@ Stats & Mech Year 1 Ch 3: Representations of data
What does the area of a histogram bar show? >> Frequency. Frequency density = frequency ÷ class width, or a multiple of it.
What is a common rule for outliers? >> More than \(1.5 \times\) IQR below \(Q_1\) or above \(Q_3\). Use the rule in the question.
What must you say when you compare two data sets? >> One measure of location and one of spread, both in the context of the question.
@ Stats & Mech Year 1 Ch 4: Correlation
In \(y = a + bx\), what does \(b\) mean? >> The change in \(y\) for each increase of 1 in \(x\). Say it in context with units.
Why is it risky to predict outside the range of the data? >> That is extrapolation: the pattern may not continue.
Does correlation show cause? >> No. A third factor may affect both, or it may be chance.
@ Stats & Mech Year 1 Ch 5: Probability
What is true for mutually exclusive events? >> They cannot both happen: \(P(A \cup B) = P(A) + P(B)\) and \(P(A \cap B) = 0\).
How do you show that two events are independent? >> Show that \(P(A \cap B) = P(A) \times P(B)\).
On a tree diagram, when do you multiply and when do you add? >> Multiply along the branches. Add between different paths.
@ Stats & Mech Year 1 Ch 6: Statistical distributions
What four conditions are needed for a binomial model? >> A fixed number of trials, two outcomes, a constant probability of success, and independent trials.
What is \(P(X = r)\) for \(X \sim B(n, p)\)? >> \(\binom{n}{r} p^r (1 - p)^{n - r}\)
How do you find \(P(X \geq 5)\) from cumulative values? >> \(1 - P(X \leq 4)\)
@ Stats & Mech Year 1 Ch 7: Hypothesis testing
How do you write the hypotheses for a binomial test? >> Use \(p\): \(H_0: p = \ldots\) and \(H_1: p < \ldots\), \(p > \ldots\) or \(p \neq \ldots\)
What is the critical region? >> The values of the test statistic that make you reject \(H_0\).
What do you change for a two-tailed test? >> Halve the significance level at each end.
@ Stats & Mech Year 1 Ch 8: Modelling in mechanics
What do "particle", "light" and "smooth" let you assume? >> Particle: no size, so no turning or air resistance from its shape. Light: no mass. Smooth: no friction.
What does "inextensible string" let you assume? >> The connected objects have the same speed and the same size of acceleration.
How do you change km h⁻¹ to m s⁻¹? >> Divide by 3.6
@ Stats & Mech Year 1 Ch 9: Constant acceleration
What are the five suvat equations? >> \(v = u + at\), \(s = ut + \frac{1}{2}at^2\), \(s = vt - \frac{1}{2}at^2\), \(v^2 = u^2 + 2as\), \(s = \frac{1}{2}(u + v)t\)
What do the gradient and area of a velocity-time graph show? >> Gradient: acceleration. Area: displacement.
What do you know at the highest point of a vertical throw? >> \(v = 0\), but the acceleration is still \(g\) downwards.
@ Stats & Mech Year 1 Ch 10: Forces and motion
What is Newton's second law? >> \(F = ma\), where \(F\) is the resultant force in the direction of the acceleration.
How do you solve problems with two connected particles? >> Write \(F = ma\) for each one, then solve together. Use the whole system if the string stays straight.
In a lift that accelerates upwards, which is larger: the reaction or the weight? >> The reaction: \(R - mg = ma\).
@ Stats & Mech Year 1 Ch 11: Variable acceleration
How do you go from displacement to acceleration, and back? >> Differentiate: \(s \to v \to a\). Integrate to go back, and find the constant each time.
How do you find when a particle is at rest? >> Solve \(v = 0\).
Why can total distance differ from displacement? >> The particle may turn back. Split the time where \(v = 0\) and add the sizes.
@ Stats & Mech Year 2 Ch 1: Regression correlation and hypothesis testing
What does it mean if \(\log y\) against \(x\) is a straight line? >> \(y = kb^x\). If \(\log y\) against \(\log x\) is straight, \(y = ax^n\).
How do you write hypotheses for a correlation test? >> \(H_0: \rho = 0\), with \(H_1: \rho > 0\), \(\rho < 0\) or \(\rho \neq 0\)
When do you reject \(H_0\) in a correlation test? >> When \(r\) is further from zero than the critical value (in the right direction for a one-tailed test).
@ Stats & Mech Year 2 Ch 2: Conditional probability
What is the formula for \(P(B \mid A)\)? >> \(\frac{P(A \cap B)}{P(A)}\)
What is the addition formula? >> \(P(A \cup B) = P(A) + P(B) - P(A \cap B)\)
How can you test for independence with conditional probability? >> \(P(A \mid B) = P(A)\)
@ Stats & Mech Year 2 Ch 3: The normal distribution
How do you standardise a normal variable? >> \(Z = \frac{X - \mu}{\sigma}\), so \(Z \sim N(0, 1)\)
When can a normal model stand in for \(B(n, p)\), and with what values? >> When \(n\) is large and \(p\) is close to 0.5. Use \(\mu = np\), \(\sigma^2 = np(1 - p)\) and a continuity correction.
What is the distribution of the sample mean? >> \(\bar{X} \sim N\left(\mu, \frac{\sigma^2}{n}\right)\)
@ Stats & Mech Year 2 Ch 4: Moments
How do you work out a moment? >> Force × perpendicular distance from the pivot, in N m, with its direction
What two things are true for a rod in equilibrium? >> The resultant force is zero, and clockwise moments = anticlockwise moments about any point.
What happens at a support when a rod is about to tilt? >> The reaction at the other support is zero.
@ Stats & Mech Year 2 Ch 5: Forces and friction
What are the parts of a weight \(mg\) on a slope at angle \(\theta\)? >> \(mg\sin\theta\) down the slope and \(mg\cos\theta\) into the slope
What is the rule for friction? >> \(F \leq \mu R\). It equals \(\mu R\) when the object moves or is about to move.
Which way does friction act? >> Against the direction of motion, or the way the object would move.
@ Stats & Mech Year 2 Ch 6: Projectiles
How do you split the starting velocity \(U\) at angle \(\alpha\)? >> Horizontal: \(U\cos\alpha\). Vertical: \(U\sin\alpha\).
What is true for horizontal and vertical motion of a projectile? >> Horizontal: constant speed. Vertical: acceleration \(g\) downwards. Time links the two.
How long is the flight from level ground to level ground? >> \(\frac{2U\sin\alpha}{g}\)
@ Stats & Mech Year 2 Ch 7: Applications of forces
How do you solve a ladder problem? >> Resolve horizontally, resolve vertically, and take moments about one end to remove unknown forces.
A box on a rough slope is about to slip down. What is \(\mu\)? >> \(\mu = \tan\theta\), if only weight, reaction and friction act
What happens to the acceleration of connected particles when the string goes slack? >> Each particle moves on its own. A particle moving up then has only its weight (and friction, if any) acting on it.
@ Stats & Mech Year 2 Ch 8: Further kinematics
How do you find position with constant velocity \(\mathbf{v}\)? >> \(\mathbf{r} = \mathbf{r}_0 + \mathbf{v}t\)
How do you find velocity from a position vector? >> Differentiate each component. Speed is the magnitude of the velocity.
When is a particle moving north-east? >> When the \(\mathbf{i}\) and \(\mathbf{j}\) components of its velocity are equal and positive.
`;
  const read = text => Object.fromEntries(text.split('\n@ ').slice(1).map(b => {
    const [name, ...rows] = b.trim().split('\n');
    return [name, rows.map(l => { const [front, back] = l.split(' >> '); return { front, back }; })];
  }));
  let made;
  const all = () => (made ||= { Economics: read(ECON), Business: read(BUS), Psychology: read(PSY), Maths: read(MATHS) });
  // Copies: a student can change or delete their own.
  const cards = (subject, topic) => (Object.hasOwn(all(), subject) && Object.hasOwn(all()[subject], topic) ? all()[subject][topic] : []).map(c => ({ ...c }));
  const plain = t => String(t).toLowerCase().replace(/[^\w' -]+/g, ' ').replace(/\s+/g, ' ').trim();
  // The built-in topics that a typed topic is about, best first: a name picked from the list, a name inside what was typed
  // (or the other way round), or else the topics whose cards use the student's own words ("how does a tariff work").
  const SMALL = /^(the|and|for|are|was|its|you|how|why|who|can|not|has|all|one|two|what|when|which|where|does|about|explain|works?|working|this|that|with|from|have|help|understand|please|topic|chapter|mean|means|meaning|using|used|between|difference|economics|business|psychology|maths|level|a-level|types?|theory|causes?|effects?|find|show|formula|name|give|many|their|they|there|people|high|higher|lower|change|changes)$/;
  const stem = w => { const s = w.replace(/'s?$/, '').replace(/(ies|y)$/, 'i').replace(/(es|s|ing|ed|e)$/, ''); return s.length > 2 ? s : w; };
  const noteOn = t => (typeof module !== 'undefined' && module.exports ? [require('./subjectbook.js'), require('./mathsbook.js')] : [root.SubjectBook, root.MathsBook]).map(b => (b === undefined ? '' : b.note(t))).join(' ');
  function find(subject, text) {
    const book = Object.hasOwn(all(), subject) ? all()[subject] : {}, names = Object.keys(book), out = new Set();
    // "Pick topics" takes the commas out of a name, so a comma always parts two topics.
    for (const part of String(text || '').split(/\s*[,;]\s*/).map(plain).filter(Boolean)) {
      const name = t => plain(t.replace(/^.*? Ch \d+: /, '').replace(/ \(.*?\)/g, '')), has = (a, b) => b.length > 3 && ` ${a} `.includes(` ${b} `);
      let hits = names.filter(t => plain(t) === part);
      if (!hits.length) hits = names.filter(t => has(part, name(t)) || has(plain(t), part));
      if (!hits.length) {
        const words = [...new Set(part.split(' ').filter(w => w.length > 2 && !SMALL.test(w)).map(stem))].filter(w => w.length > 2);
        const count = (s, w) => plain(s).split(/[ -]/).filter(x => stem(x) === w).length;
        const score = t => { const got = words.map(w => count(t, w) * 4 + book[t].reduce((n, c) => n + count(c.front, w) * 2 + count(c.back, w), 0) + count(noteOn(t), w)); return got.filter(Boolean).length * 100 + got.reduce((a, b) => a + b, 0); };
        const best = names.map(t => [score(t), t]).filter(x => x[0] >= 100 * Math.ceil(words.length / 2) && words.length).sort((a, b) => b[0] - a[0]);
        hits = best.slice(0, 2).filter(x => x[0] % 100 >= best[0][0] % 100 / 2 && x[0] - x[0] % 100 === best[0][0] - best[0][0] % 100).map(x => x[1]);
      }
      hits.forEach(t => out.add(t));
    }
    return [...out];
  }
  const api = { all, cards, find, subjects: ['Economics', 'Maths', 'Business', 'Psychology'] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CardBook = api;
})(typeof window !== 'undefined' ? window : globalThis);
