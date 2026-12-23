// Middle-length exam questions (8 to 12 marks) for A-level Economics, Business and Psychology, written for FocusRevise (not
// copied from any exam board or book). The same idea is asked in each board's own way: AQA Economics and Business ask to
// explain or analyse (9 marks, no evaluation), Edexcel asks to discuss (12) or assess (10), and Psychology is 8 marks.
// "@ Topic" starts a question. A: AQA wording. E: Edexcel wording. + analysis point. - evaluation point.
// D: another name for its diagram (subjectbook.js). = model answer. ~ its evaluation part, which AQA Economics and Business answers leave out.
(root => {
  'use strict';
  const ECON = `
@ Production possibility frontiers
A: Explain, using a production possibility frontier diagram, how a rise in investment today can affect a country's living standards now and in the future.
E: Discuss whether a country should produce more capital goods and fewer consumer goods.
+ Moving along the PPF towards capital goods has an opportunity cost: fewer consumer goods now
+ More capital goods raise productivity, so the PPF shifts out later
- It depends on current living standards: a poor country may not be able to give up food and housing
- The gain depends on whether the capital is used well and how fast it wears out
= A PPF shows the most of two goods an economy can make when all its resources are used fully and efficiently. If the economy is on its frontier, making more capital goods means moving resources out of consumer goods. The opportunity cost is the consumer goods given up, so living standards fall now. However, capital goods such as machines and railways help workers to make more each hour. Productivity rises, so the country can make more of both goods. The whole PPF shifts outwards. In later years people can have more consumer goods than before, so living standards rise in the long run.
~ However, whether this is wise depends on how poor the country is. If many people lack food, giving up consumer goods now causes real hardship, and the future gain may not be worth it. It also depends on the quality of the investment: a railway that few people use will not shift the PPF. A country with spare resources is inside its PPF and can make more of both with no opportunity cost. Overall, more capital goods are worthwhile mainly for a country that already meets basic needs.
@ Price elasticity of demand
A: Explain how knowing the price elasticity of demand for its product can help a firm to raise its total revenue.
E: Discuss how useful price elasticity of demand is to a firm when it sets its prices.
+ Inelastic demand: a price rise causes a smaller percentage fall in quantity, so revenue rises
+ Elastic demand: a price cut causes a larger percentage rise in quantity, so revenue rises
- PED is an estimate from past data, and rivals or tastes may change
- Revenue is not profit: costs matter too
= Price elasticity of demand (PED) measures how much quantity demanded responds to a change in price. If PED is between 0 and -1, demand is inelastic. For example, when PED is -0.5, a 10% price rise cuts quantity by only 5%. The gain from the higher price is bigger than the loss of sales, so total revenue rises. This is why a train company can raise fares for commuters. If PED is greater than 1 in size, demand is elastic. A price cut then brings a larger percentage rise in quantity, so revenue rises. A firm that knows its PED can therefore choose the right direction for a price change.
~ However, PED figures are estimates from past sales. If a new rival enters or incomes change, the figure may be wrong. PED also changes along a straight-line demand curve, so it is only a guide for small changes. In addition, higher revenue from a price cut may not mean higher profit, because making more units adds to costs. PED is therefore useful, but only alongside data on costs and rivals.
@ Income elasticity of demand
A: Explain how a recession is likely to affect firms that sell normal, luxury and inferior goods.
E: Discuss the likely effects of a recession on the revenue of a supermarket that sells both basic and luxury food.
+ Luxury goods have YED above 1, so demand falls by a larger percentage than income
+ Inferior goods have negative YED, so demand rises when incomes fall
- The effect depends on the mix of goods and how deep and long the recession is
- The shop can change its range or prices to limit the loss
= In a recession real incomes fall. Income elasticity of demand (YED) measures how demand responds. Luxury food, such as fine cheese, may have a YED of about 2. A 5% fall in income would then cut demand by about 10%, so revenue from these goods falls sharply. Necessities, such as bread, have a YED between 0 and 1, so demand falls only a little. Inferior goods, such as own-brand noodles, have a negative YED. As incomes fall, shoppers switch to them from dearer brands, so demand and revenue rise.
~ However, the total effect depends on how much of the shop's sales are luxury goods. A shop with a strong own-brand range may even gain, because people who used to eat in restaurants now cook at home. It also depends on how long the recession lasts and whether the shop changes its range quickly. Overall, revenue is likely to fall only a little, because most food is a necessity.
@ Price elasticity of supply
A: Explain why the supply of fresh fruit is price inelastic in the short run, and what this means for its price when demand rises.
E: Discuss the factors that determine the price elasticity of supply of fresh fruit.
+ Growing takes time, so farmers cannot raise output quickly when price rises
+ Fruit cannot be stored for long, so there are few stocks to release
+ Inelastic supply means a rise in demand mostly raises price, not quantity
- In the long run farmers can plant more, so supply is more elastic
- Imports and cold storage make supply more elastic even in the short run
= Price elasticity of supply measures how much quantity supplied responds to a change in price. For fresh fruit it is low in the short run. Trees take years to grow, so farmers cannot pick more just because the price has risen. Fruit also goes bad quickly, so there are few stocks to sell. The supply curve is therefore steep. When demand rises, the demand curve shifts right along this steep curve. Quantity rises only a little, and most of the change is seen in a much higher price. For example, a 20% rise in demand might raise the price by far more than 20% until the next harvest.
~ However, time is the key factor. Over several years farmers can plant more trees or use more land, so supply becomes more elastic. Some fruit, such as strawberries, grows in months and in greenhouses, so its supply is more elastic than that of apples from new trees. A country that can import fruit also has more elastic supply. Time is therefore the most important factor, but its effect depends on the type of fruit.
@ Indirect taxes and subsidies
A: Explain, using a diagram, how a subsidy for home insulation could affect its price and the quantity sold.
E: Discuss whether a government should subsidise electric cars.
D: subsidy
+ A subsidy lowers firms' costs, so supply shifts right, price falls and quantity rises
+ If the good has external benefits, higher output moves the market nearer to the social optimum
- The effect depends on PED: with inelastic demand quantity rises only a little
- There is an opportunity cost, and richer buyers may gain the most
= A subsidy is a payment from the government to firms for each unit made. It lowers the cost of production, so the supply curve shifts down and to the right by the amount of the subsidy. At the old price there is now excess supply, so the price falls and the quantity demanded rises along the demand curve. Consumers gain a lower price, and producers keep the rest of the subsidy. If the good brings external benefits, such as cleaner air, the free market makes too little of it. The subsidy raises output towards the socially best level, so the welfare loss gets smaller.
~ However, the effect depends on price elasticity of demand. If buyers do not respond much to price, a costly subsidy changes little. There is also an opportunity cost, because the money could be spent on buses, which help people who cannot afford a new car at all. The subsidy may go to richer households who would have bought the good anyway. It is best when demand is elastic and the subsidy is aimed at people on lower incomes.
@ Externalities
A: Explain, using a diagram, why a free market is likely to produce too much of a good that causes pollution.
E: Discuss whether a tax is the best way to reduce pollution from factories.
+ Firms look only at private costs, so MSC is above MPC and output is above the social optimum, causing a welfare loss
+ A tax equal to the external cost makes the firm pay it, so output falls to the optimum
- It is hard to measure the external cost, so the tax may be too high or too low
- If demand is inelastic, output falls little; permits or regulation may work better
= A negative externality of production is a cost to third parties, such as breathing problems from smoke. The firm counts only its private costs, so it produces where MPC equals MPB. The marginal social cost is higher than the marginal private cost, because it includes the external cost. The best output for society is where MSC equals MSB, which is lower. The market therefore makes too much, and there is a welfare loss on each extra unit. A tax equal to the external cost raises the firm's costs, so supply shifts left. Price rises and output falls towards the social optimum. The external cost is then internalised.
~ However, the government rarely knows the true external cost, so the tax may be set at the wrong level. If demand for the good is inelastic, the tax brings in revenue but output hardly falls. Firms may also move to countries with weaker rules. Pollution permits give a certain limit on the total amount, which may be better for a very harmful gas. A tax is useful, but probably works best with permits or rules on the worst pollutants.
@ Public goods and free riders
A: Explain why street lighting is unlikely to be provided by a free market.
E: Discuss whether all public goods must be provided by the government.
+ Non-excludable: nobody can be stopped from using it, so people free ride and firms earn no revenue
+ Non-rival: one person's use does not reduce what is left for others
- Technology can make some goods excludable, such as toll roads and coded TV signals
- Government provision has an opportunity cost and it is hard to know the right amount
= A public good is non-excludable and non-rival. Street lighting is non-excludable because nobody walking past can be stopped from using the light. It is non-rival because one more walker does not reduce the light for others. As people can use it without paying, each person has a reason to wait for someone else to pay. This is the free rider problem. A private firm would earn little or no revenue, so it would not supply the lighting, even though the benefit to society is larger than the cost. The good is missing from the market, which is a complete market failure.
~ However, not every public good needs the government to make it. New technology can make some goods excludable: roads can have tolls and TV signals can be coded. The government can also pay private firms to do the work. It is hard to know how much people truly value the good, so the government may provide too much or too little. For pure public goods such as national defence, though, government funding from tax is almost certainly needed.
@ Information gaps and asymmetric information
A: Explain how information gaps can lead to too little of some goods and too much of others being consumed.
E: Discuss whether giving people more information is the best way to correct information gaps.
+ People may not know the long-term benefits of a pension or a vaccine, so they buy too little
+ People may not know the harm of a good, so they buy too much of it
+ Sellers may know more than buyers, so buyers pay too much or trust nobody
- Information is cheap and leaves people free to choose
- Habit, addiction or short-term thinking may mean that information changes little
= An information gap exists when a buyer or a seller lacks the facts needed for a good decision. Young workers may not know how much a pension would be worth to them, so they save too little. The demand curve lies to the left of where it would be with full information, and there is under-consumption. In the same way, people who do not know the harm from too much sugar buy too much of it. With asymmetric information, one side knows more. A used-car seller may hide a fault, so the buyer pays too much. In each case resources are allocated badly, so the market fails.
~ Labels, campaigns and rules on adverts can shift demand towards the best level. They cost little and leave people free to choose. However, many people know that smoking is harmful and still smoke, because of addiction or habit. Facts may also be ignored if there are too many of them. Information is therefore a good first step, but for harmful or addictive goods it works best with a tax or a rule.
@ Maximum and minimum prices
A: Explain, using a diagram, the likely effects of a maximum rent set below the market rent.
E: Discuss whether a maximum rent is a good way to help people on low incomes.
+ Below equilibrium, quantity demanded rises and quantity supplied falls, so there is a shortage
+ Tenants who already have a home pay less
- Landlords may sell or spend less on repairs, so the shortage grows in the long run
- Building more homes or paying housing benefit may help more people
= A maximum price is the highest price the law allows. To have an effect it must be below the equilibrium. At the lower rent, more people want to rent, so quantity demanded extends. Landlords earn less, so quantity supplied contracts. The gap between the two is excess demand, or a shortage. People who already have a home gain, because more of their income is left for food and heating. Others cannot find a home at all. With no price rise to ration homes, landlords may use waiting lists or choose tenants they like, and some may charge hidden fees.
~ In the short run supply is inelastic, so the shortage may be small and many tenants gain. In the long run supply is more elastic. Landlords sell flats or stop repairing them, so the shortage grows and quality falls. New tenants, who are often young and poor, lose the most. A policy that shifts supply right, such as building social housing, treats the cause and not the symptom. A rent cap is therefore best used only for a short time, alongside more building.
@ Government failure
A: Explain two reasons why a government policy to correct a market failure may lead to government failure.
E: Discuss whether government intervention in a market usually makes the outcome better.
+ Unintended effects, such as smuggling when a tax on cigarettes is very high
+ Lack of information, so a tax or subsidy is set at the wrong level
+ High running costs can be larger than the benefits
- Many policies bring large net benefits, such as the ban on smoking indoors
- It depends on the size of the market failure and how well the policy is designed
= Government failure happens when intervention leads to a worse use of resources than before. One reason is unintended effects. A very high tax on cigarettes gives smugglers a reason to sell illegal ones. The government loses tax revenue, and smokers buy goods that may be more harmful. A second reason is lack of information. A government cannot measure exactly the cost of pollution, so it may set a tax too high. Firms then cut output below the best level or move abroad, and jobs are lost. In both cases the new welfare loss may be bigger than the first one.
~ However, failure is not certain. The ban on smoking in public places in the UK cut harm at a low cost. Whether intervention helps depends on how large the market failure is: when it is serious, as with climate change, even an imperfect policy may be better than none. It also depends on design, checks and the cost of running it. Intervention can improve the outcome, but only when its benefits have been weighed against its costs.
@ Economic growth: causes and constraints
A: Explain how a rise in investment can cause both short-run and long-run economic growth.
E: Discuss whether economic growth always improves living standards.
+ Investment is part of AD, so AD shifts right and real GDP rises in the short run, helped by the multiplier
+ More capital raises productive capacity, so LRAS shifts right
- Growth may bring inequality, pollution and longer working hours
- It depends on what is made and who gets the income
= Investment is spending by firms on capital goods. It is part of aggregate demand (AD = C + I + G + (X - M)), so a rise shifts AD to the right. If there is spare capacity, real GDP rises. The workers who build the new factories spend their wages, so the multiplier makes the final rise larger. This is short-run, or actual, growth. Later, the new machines let each worker make more. The productive capacity of the economy rises, so LRAS shifts to the right. This is long-run, or potential, growth. Higher real GDP per person can then bring higher incomes, more jobs and more tax revenue for health and schools.
~ However, growth does not always raise living standards. If most of the extra income goes to the richest people, the typical household gains little. Growth may also cause pollution and traffic, which harm health and are not counted in GDP. It depends on the kind of growth: growth led by clean technology and shared through taxes and public services does far more good. Growth makes better living standards possible, but it does not make them certain.
@ Inflation and CPI
A: Explain how a high and unexpected rate of inflation can harm households and firms.
E: Discuss whether a high rate of inflation is always harmful to an economy.
+ Real incomes fall if wages rise more slowly than prices
+ Exports become less competitive, and firms face uncertainty and cut investment
- Borrowers gain, as the real value of debt falls
- It depends on the cause, the rate, and whether it was expected
= Inflation is a sustained rise in the general price level. If prices rise by 8% and wages by 4%, real incomes fall by about 4%. Households can buy less, so living standards fall, most of all for people on fixed incomes. Savers lose too if the interest rate is lower than inflation. Firms also suffer. If prices rise faster than in other countries, exports become less competitive and sales abroad fall. High inflation is often hard to predict, so firms cannot be sure of future costs and returns. They may delay investment, which slows long-run growth.
~ However, some groups gain. People with mortgages find that the real value of their debt falls. Mild inflation caused by strong demand may come with rising output and jobs, and it lets firms adjust real wages. The harm depends on whether inflation was expected, because wages and benefits can then be adjusted. A low, stable rate near 2% is not harmful, but high and unpredictable inflation usually is.
@ Unemployment measures and types
A: Explain how a fall in aggregate demand and a change in the structure of industry can each cause unemployment.
E: Discuss whether higher government spending is the best way to reduce unemployment.
+ Cyclical unemployment: low AD means firms need fewer workers
+ Structural unemployment: workers lack the skills or live in the wrong place for new jobs
- Higher AD treats cyclical but not structural unemployment
- It may cause inflation and a larger budget deficit
= Cyclical unemployment is caused by too little aggregate demand. In a recession households spend less, so firms cut output. As demand for labour is derived from demand for goods, firms cut jobs. Structural unemployment comes from a long-term change in industry. When coal mines close, miners may not have the skills for jobs in software, or may live far from them. There may be vacancies and unemployed people at the same time. This is called occupational and geographical immobility. A worker who is out of work for a long time may also lose skills and confidence, so it gets even harder to find a job.
~ A rise in government spending raises AD, so firms take on workers and cyclical unemployment falls. The multiplier makes the effect larger. However, more spending does little for structural unemployment, because the unemployed still lack the right skills. If the economy is near full capacity, higher AD mostly raises prices. It may also raise the budget deficit. Training and help with moving take longer but deal with the cause. The best policy therefore depends on the type of unemployment: higher spending fits a recession, and supply-side policies fit structural unemployment.
@ Balance of payments
A: Explain two possible causes of a large deficit on the current account of the balance of payments.
E: Discuss whether a large current account deficit is a serious problem for an economy.
+ Strong growth in consumer spending pulls in imports
+ Low productivity or a strong currency makes exports less competitive
- A deficit can be paid for by inflows of investment, so it may not matter in the short run
- It is more serious if it is large, long-lasting and caused by weak competitiveness
= A current account deficit means that more money leaves the country than enters it for trade, incomes and transfers. One cause is fast growth in consumer spending. As incomes rise, people buy more imports, such as phones and foreign holidays, and the higher the marginal propensity to import, the larger the effect. A second cause is poor competitiveness. If productivity grows more slowly than abroad, unit labour costs and export prices are higher. Foreign buyers switch to other sellers, so exports fall. A strong exchange rate has the same effect, because it makes exports dearer and imports cheaper.
~ A deficit need not be serious. If it is caused by firms importing machines, it may raise exports later. It can also be paid for by foreign investment coming in. However, the country may be building up debts to the rest of the world, and if investors lose trust the currency may fall sharply. The key questions are the size of the deficit as a share of GDP, how long it lasts and its cause. A deficit from low productivity is the most worrying.
@ Aggregate demand and its components
A: Explain how a fall in interest rates is likely to affect the components of aggregate demand.
E: Discuss the likely effect of a fall in interest rates on aggregate demand.
+ Consumption rises: loans and mortgages cost less, saving pays less, and higher house prices make owners feel richer
+ Investment responds to the cost of loans and to confidence
- The size depends on confidence and on how low rates already are
- Fixed-rate mortgages delay the effect, and savers lose income
= Aggregate demand is C + I + G + (X - M). A fall in interest rates makes saving less rewarding and loans cheaper. People with variable mortgages have more money left each month, so consumption rises. Firms find that more projects are worth more than the cost of a loan, so investment rises. Lower rates may also lead investors to move money abroad, so the exchange rate falls. Exports become cheaper and imports dearer, so net exports rise. Cheaper mortgages may push up house prices, so owners feel richer and spend more. This is the wealth effect. All of these shift AD to the right.
~ However, the size of each effect depends on confidence. In a deep recession, people may save and firms may not invest even when loans are cheap. Many people have fixed-rate mortgages, so they gain nothing for a few years, and people who live on their savings have less to spend. If rates are already near zero, a further cut can do little. A weak world economy would also limit exports. The effect on consumption matters the most, because it is the largest part of AD.
@ The multiplier
A: Explain why a £10bn rise in government spending may raise national income by more than £10bn.
E: Discuss the factors that determine the size of the multiplier in an economy.
+ One person's spending is another's income, so there are further rounds of spending
+ The multiplier is 1 ÷ (1 - MPC), or 1 ÷ (MPS + MPT + MPM)
- High leakages to saving, tax and imports make it small
- With no spare capacity, prices rise and real output does not
= The multiplier is the number of times by which a rise in an injection raises national income. If the government spends £10bn on hospitals, builders and suppliers earn £10bn. They spend part of this, which becomes income for shops and their workers, who spend part of it again. Each round is smaller, because some of the income leaks into saving, tax and imports. If the marginal propensity to consume is 0.6, the multiplier is 1 ÷ (1 - 0.6) = 2.5, so income rises by £25bn in the end.
~ The size depends on the leakages. An open economy such as the UK buys many imports, so its multiplier is probably small. It also depends on who receives the money: people on low incomes spend most of an extra pound, so their MPC is high. Spare capacity matters as well. If the economy is near full employment, the extra demand mostly raises prices. The multiplier also takes time and is hard to measure. Leakages are the main factor, but spare capacity decides whether real output can rise at all.
@ Fiscal policy
A: Explain how a cut in income tax could affect aggregate demand and aggregate supply.
E: Discuss whether a cut in income tax is a good way to increase economic growth.
+ Higher disposable income raises consumption, so AD shifts right
+ A lower tax rate may give people a reason to work more, so LRAS shifts right
- People may save the extra money or buy imports
- Lower tax revenue may mean a bigger deficit or cuts in public services
= Fiscal policy is the use of government spending and taxes to affect the economy. A cut in income tax raises disposable income, so households spend more. Consumption is the largest part of aggregate demand, so AD shifts right and real GDP rises. The multiplier may make the rise larger. There may also be an effect on supply. When people keep more of each extra pound they earn, work pays more. Some may take a job or work longer hours, so the labour supply grows. LRAS then shifts right, which allows growth with less pressure on prices.
~ However, households may save the money if confidence is low, or spend it on imports. Many workers cannot choose their hours, so the effect on supply may be small. The government also loses revenue. If it cuts training or roads to pay for the tax cut, long-run growth may fall. A cut aimed at people on low incomes would raise spending more, because they have a higher MPC. A tax cut can help in a recession, but spending on education may do more for long-run growth.
@ Monetary policy and the Bank of England
A: Explain how a rise in the base rate can reduce the rate of inflation.
E: Discuss whether raising interest rates is the best way to reduce inflation.
D: cyclical unemployment
+ Loans and mortgages cost more and saving pays more, so consumption and investment fall and AD shifts left
+ The exchange rate may rise, so imports are cheaper and cost pressure falls
- Interest rates do little about cost-push inflation, such as dearer oil
- There is a long time lag, and growth and jobs may suffer
= The base rate is set by the Bank of England's Monetary Policy Committee, which has a 2% target for CPI inflation. When it rises, commercial banks charge more for loans. People with variable mortgages have less to spend, and others save more and borrow less. Firms cancel some projects because loans cost more. Consumption and investment fall, so AD shifts left, and there is less pressure on prices. Higher rates may also attract money from abroad. The pound rises, so imported food and materials cost less. This lowers firms' costs and helps to reduce inflation.
~ However, the policy works best on demand-pull inflation. If prices rise because of a world oil shortage, higher rates do not produce more oil; they only cut demand, so output and jobs fall. It can take up to two years for the full effect. Many people now have fixed-rate mortgages, so the effect is slower. Supply-side policies may cut inflation without lost growth, but they take years. Raising rates is therefore the best quick tool for demand-pull inflation, and a costly one for cost-push inflation.
@ Supply-side policies
A: Explain how spending on training can affect inflation and economic growth in the long run.
E: Discuss whether supply-side policies are the best way to improve a country's international competitiveness.
+ Skilled workers are more productive, so LRAS shifts right and real GDP can rise
+ Lower unit labour costs reduce the pressure on prices and make exports cheaper
- Long time lag, high cost and no certain result
- A weak currency or lower wages may improve competitiveness faster
= Supply-side policies aim to raise the productive capacity of the economy. When the government pays for training, workers gain skills and make more each hour. Productivity rises, so LRAS shifts right. The economy can grow without hitting its capacity, so real GDP rises and the price level is lower than it would have been. Higher productivity also cuts unit labour costs, because the same wage now pays for more output. Firms can charge less for exports or improve their quality, so they become more competitive abroad. More exports then add to growth.
~ However, training takes years to work, while a fall in the exchange rate makes exports cheaper at once. Training also costs money, and trained workers may move abroad. Some policies, such as weaker workers' rights, may raise inequality. On the other hand, a weak currency raises the cost of imports and may start inflation, so its benefit can fade. Supply-side policies are therefore the best long-run answer, because they treat the cause: low productivity.
@ Macroeconomic objectives
A: Explain why a government may find it hard to have low unemployment and low inflation at the same time.
E: Discuss whether a government can achieve all its macroeconomic objectives at the same time.
D: phillips curve
+ Higher AD cuts unemployment but causes demand-pull inflation, as the short-run Phillips curve shows
+ Fast growth pulls in imports and worsens the current account
- Supply-side policies can improve several objectives together
- The conflict is smaller when there is spare capacity
= Governments usually aim for growth, low unemployment, low and stable inflation and a sound balance of payments. Some of these conflict. If AD rises, firms take on more workers, so unemployment falls. As spare labour runs out, wages rise and firms pass on the cost, so inflation goes up. The short-run Phillips curve shows this trade-off. Faster growth also raises incomes, and people spend part of this on imports. The current account then gets worse. To bring inflation down, the central bank may raise interest rates. This cuts AD, so firms sell less and need fewer workers. In this way, a policy that helps one objective harms another.
~ However, the conflicts are not fixed. When an economy has a lot of spare capacity, AD can rise and cut unemployment with little inflation. Supply-side policies that shift LRAS right can raise growth, cut unemployment and hold prices down together, although they take years. Outside shocks, such as higher oil prices, can harm all the objectives at once. In the short run a government usually has to choose what matters most, but in the long run good supply-side policy makes the conflicts much smaller.
@ Economies and diseconomies of scale
A: Explain how a supermarket's long-run average cost may change as it grows.
E: Discuss whether a firm should always try to grow as large as possible.
+ Economies of scale: bulk buying, better technology and cheaper loans lower LRAC
+ Diseconomies of scale: poor communication, control and motivation raise LRAC
- Larger firms gain market power, but regulators may step in
- A small firm can do well in a niche market where customers pay for service
= As a supermarket grows, its long-run average cost first falls. It can buy in bulk and get lower prices from suppliers, which is a purchasing economy. It can spread the cost of a warehouse system over more sales, which is a technical economy. Banks see it as less risky, so its loans are cheaper. These are internal economies of scale. After some size, LRAC may rise. Head office is far from the shops, so messages are slow and mistakes grow. Workers may feel unimportant and work less hard. These diseconomies of scale push up the average cost, so the LRAC curve is U-shaped.
~ Growth can bring lower costs and more market power, so profit may rise. However, past the minimum efficient scale there is little to gain, and beyond some size costs go up. Competition authorities may block a merger that makes a firm too big. Some firms, such as a local bakery, earn more by staying small and offering a personal service. A firm should grow only while the extra revenue is above the extra cost.
@ Perfect competition
A: Explain, using a diagram, why firms in perfect competition make only normal profit in the long run.
E: Discuss whether perfect competition is always better for consumers than monopoly.
+ Free entry: supernormal profit attracts firms, supply shifts right and price falls to minimum AC
+ In the long run P = MC and output is at minimum AC, so the market is allocatively and productively efficient
- No supernormal profit to spend on research, so dynamic efficiency may be weak
- A monopoly with large economies of scale may charge a lower price
= In perfect competition there are many firms selling the same product, with full information and no barriers to entry. Each firm is a price taker. If firms make supernormal profit in the short run, new firms enter. Market supply shifts right, so the price falls until it just equals the lowest average cost. No more firms then enter, and each firm makes normal profit. At this point price equals marginal cost, so there is allocative efficiency, and output is at minimum average cost, so there is productive efficiency. Consumers pay a low price.
~ However, these firms have no supernormal profit to spend on research, so there may be little new technology. Every product is the same, so there is no choice of brand or style. A monopoly with large economies of scale could have costs so low that its price is below the competitive price, as in the supply of water. Real markets are rarely perfect. Perfect competition gives low prices now, but in industries that need research, large firms may serve consumers better over time.
@ Monopoly
A: Explain, using a diagram, why a monopoly is likely to charge a higher price and make less than a competitive market.
E: Discuss whether monopolies are always bad for consumers.
+ Profit is highest where MC = MR, so price is above MC and output is lower: allocative inefficiency
+ Barriers to entry keep supernormal profit in the long run
- Supernormal profit can pay for research and better products
- Economies of scale may give lower prices, and regulators can limit the power
= A monopoly is the only seller, or has great market power, and is protected by high barriers to entry. It makes the most profit where MC equals MR. The price is read from the AR curve above this output. As AR is above MR, the price is higher than marginal cost, so there is allocative inefficiency. In a competitive market, price would equal MC, with a lower price and a higher output. The monopoly therefore takes some consumer surplus as profit, and there is a deadweight loss. Because new firms cannot enter, the supernormal profit lasts in the long run.
~ However, a monopoly may use its profit for research, as medicine companies do, so consumers gain better products later. If it has large economies of scale, its costs may be so low that the price is below the competitive price. This is true of a natural monopoly such as a rail network. Its power also depends on how contestable the market is and on regulators. Monopolies are harmful when they are protected and lazy, but not in every case.
@ Oligopoly
A: Explain why prices in an oligopoly may change little even when costs change.
E: Discuss whether firms in an oligopoly are likely to compete on price.
+ Interdependence: each firm must think about how rivals will react
+ Kinked demand: rivals follow a price cut but not a rise, so neither raises revenue
- Price wars do happen when a new firm enters or demand falls
- Firms often use advertising, quality and loyalty cards instead
= An oligopoly is a market with a few large firms, so they are interdependent. A firm that raises its price expects its rivals to keep theirs. Demand is then elastic and it loses many customers. A firm that cuts its price expects rivals to follow. Demand is then inelastic and it gains few customers. The demand curve has a kink at the current price, and total revenue falls in both directions. This also makes a gap in the MR curve, so small changes in cost do not change the best price. Prices therefore stay stable, and firms compete through brands, quality and loyalty cards.
~ However, price competition does happen. When low-cost supermarkets entered the UK market, the large chains cut many prices. Firms with lower costs may start a price war to win market share. Price competition is more likely when products are alike and when demand is falling. Firms may also collude, although this is illegal. In most years, non-price competition is more likely, because a price war cuts everyone's profit.
@ Price discrimination
A: Explain the conditions a train company needs to charge different passengers different prices for the same journey.
E: Discuss whether price discrimination harms consumers.
+ Market power, separate groups with different PED, and no resale between them
+ A higher price where demand is inelastic and a lower one where it is elastic raises profit
- Some people can now afford to travel, and spare seats are filled
- Extra profit may be spent on a better service, but peak travellers lose consumer surplus
= Price discrimination means charging different prices for the same product when costs do not explain the difference. The company needs three things. First, it needs market power, so that it can set its price. Second, it must be able to split buyers into groups with different price elasticities. Commuters must travel at 8 am, so their demand is inelastic; students can travel later, so theirs is elastic. Third, it must stop resale, which it does with railcards and named tickets. It then sets MR equal to MC in each group, so commuters pay more and students pay less, and total profit rises.
~ Commuters lose consumer surplus, which becomes profit. This may be unfair if they are not rich and have no other way to travel. However, students and older people may travel only because of the lower fare, so output is higher. Filling empty seats also spreads fixed costs, and the profit may keep quiet lines open. It depends on who pays more and how the profit is used. On trains, price discrimination probably helps more people than it harms.
@ Contestable markets
A: Explain how the threat of new firms can affect the prices and profit of firms already in a market.
E: Discuss whether a market with only a few firms can still give low prices.
+ Low sunk costs and low barriers allow hit-and-run entry
+ Firms may use limit pricing and earn only normal profit, even if there are few of them
- Brand loyalty, patents and high sunk costs reduce the threat
- Firms may collude if they feel safe
= A market is contestable when firms can enter and leave at low cost. The key is low sunk costs, which are costs that cannot be recovered on leaving. If firms make supernormal profit, a new firm can enter, take some of it and leave again. This is hit-and-run entry. Firms already in the market know this, so they keep prices close to average cost and earn only normal profit. This can happen even if there is just one firm. The threat of competition, not the number of firms, holds down prices, and firms have a reason to be efficient.
~ However, few markets are truly contestable. An airline can lease planes, but it may not get landing slots at a busy airport. Strong brands and loyalty schemes also make entry harder. A firm may cut its price just when a rival enters, which frightens others away. On the other hand, online shops have cut entry costs in many markets. A market with few firms can give low prices, but only when sunk costs are low and customers will switch.
@ Wage determination
A: Explain, using a diagram, why doctors earn higher wages than cleaners.
E: Discuss whether differences in wages are caused only by differences in productivity.
+ Doctors have a high marginal revenue product, so demand for them is high
+ Supply is low and inelastic because training is long and needs high grades
- Discrimination, trade unions and monopsony power also affect wages
- For public sector workers, wages are partly set by the government
= Wages are set by the demand for and the supply of labour. The demand for labour is derived and depends on marginal revenue product (MRP), the value of the extra output of one more worker. A doctor's work is highly valued, so the demand curve for doctors is far to the right. The supply of doctors is small and inelastic, because training takes many years and needs very good grades. High demand and low supply give a high equilibrium wage. Cleaners need little training, so many people can do the job. Supply is large and elastic, so the wage is low even though the work is useful.
~ However, MRP is hard to measure in many jobs, such as nursing, and the government is the main employer. A monopsony employer can pay less than MRP. A strong union can raise pay. Discrimination may also mean that people with the same productivity are paid differently. Dangerous or dull jobs may pay more to attract workers. Productivity and scarce skills explain a large part of wage gaps, but not all of them.
@ National minimum wage
A: Explain, using a diagram, how a rise in the national minimum wage could affect employment in a competitive labour market.
E: Discuss whether a higher national minimum wage is good for low-paid workers.
+ Above equilibrium, demand for labour contracts and supply extends, so there may be excess supply of labour
+ Workers who keep their jobs earn more, so in-work poverty may fall
- With a monopsony employer, employment may stay the same or even rise
- It depends on the elasticity of demand for labour and how high the wage is set
= A minimum wage is the lowest hourly wage the law allows. If it is set above the equilibrium, it costs firms more to hire each worker. The quantity of labour demanded falls, as some workers cost more than the value of what they produce. At the same time, more people want to work at the higher wage. The gap is excess supply of labour, which is real wage unemployment. Workers who keep their jobs gain a higher income, so they can buy more. The number of jobs lost depends on how elastic the demand for labour is.
~ However, real labour markets are not perfectly competitive. If one large employer has monopsony power, it pays less than the value of the work. A minimum wage can then raise both pay and jobs. Higher pay may also raise morale and cut the number who leave. Evidence from the UK suggests that job losses have been small, although hours may be cut. Many poor households have no one in work and so gain nothing. A moderate rise is good for most low-paid workers, but a very large one is a risk.
@ Protectionism
A: Explain, using a diagram, the likely effects of a tariff on imported steel.
E: Discuss whether a country should use tariffs to protect its steel industry.
+ A tariff raises the domestic price, so domestic output rises and imports fall
+ The government gains revenue, and jobs in steel are protected
- Firms that use steel pay more, consumers lose surplus and there is a welfare loss
- Other countries may retaliate; an infant industry may need help for a short time
= A tariff is a tax on imports. Before it, the country buys at the world price and imports the gap between domestic demand and supply. The tariff raises the price from Pw to Pw + tariff. Domestic firms extend supply because the price is higher, and buyers cut the quantity they demand. Imports fall from both sides. Domestic steel firms gain producer surplus and may keep more workers. The government collects the tariff on each unit still imported. Consumers lose surplus because they pay more and buy less. On the diagram, part of this lost surplus goes to no one: the two small triangles are the welfare loss.
~ The loss to consumers is larger than the gains, so there is a net welfare loss. Car makers that use steel face higher costs and may lose more jobs than the tariff saves. Other countries may put tariffs on the country's exports. The case is stronger if steel is needed for defence, or if foreign firms sell below cost, which is called dumping. A tariff may be right for a short time against dumping, but as a lasting policy it protects inefficient firms.
@ Comparative and absolute advantage
A: Explain how two countries can both gain from trade even if one is better at making both goods.
E: Discuss whether countries always gain from specialising and trading.
+ Comparative advantage: a country should make the good for which its opportunity cost is lower
+ Specialising raises total output, and trade at a rate between the two opportunity costs lets both consume more
- The theory leaves out transport costs, trade barriers and changes in demand
- Relying on a few goods is risky, and some workers lose their jobs
= A country has an absolute advantage if it can make more of a good with the same resources. It has a comparative advantage if it gives up less of other goods to make it. Suppose country A can make 10 cars or 20 tonnes of wheat, and country B can make 2 cars or 10 tonnes of wheat. A gives up 2 tonnes of wheat for each car; B gives up 5. A should make cars and B should make wheat, even though A is better at both. Total output can then rise. If they trade at a rate between 2 and 5 tonnes a car, both can consume beyond their own PPF.
~ However, the theory assumes no transport costs, no tariffs and workers who can change jobs easily. In fact, a farm worker cannot quickly become a car maker, so some people lose their jobs. A country that depends on one crop suffers if its world price falls. Specialising in simple goods may also hold back development. Most countries gain from trade overall, but the gains are not shared equally, so retraining is important.
@ Exchange rate changes and the economy
A: Explain how a fall in the value of the pound could affect the UK's economic growth and inflation.
E: Discuss whether a fall in the value of the pound is good for the UK economy.
D: aggregate demand
+ Exports are cheaper abroad and imports dearer, so net exports and AD rise
+ Dearer imported materials raise costs, so SRAS shifts left and inflation rises
- It depends on elasticities (Marshall-Lerner) and on spare capacity
- Households lose, as imported food and fuel cost more
= When the pound falls, UK exports cost less in foreign money, so foreign buyers want more of them. Imports cost more in pounds, so UK buyers switch to goods made at home. Net exports rise, so AD shifts right, and real GDP and jobs increase. Tourism to the UK rises too. However, the UK imports much of its food, fuel and parts. These now cost more, so firms' costs rise and SRAS shifts left. Prices go up. With higher AD as well, both cost-push and demand-pull inflation are possible.
~ Whether the trade balance gets better depends on the Marshall-Lerner condition: the PEDs of exports and imports must add up to more than 1. In the short run orders are fixed, so it may get worse first, as the J-curve shows. If UK exporters use many imported parts, their gain is small. The effect is best when there is spare capacity. For an economy in recession a weaker pound can help growth, but for families on low incomes the higher prices are a real cost.
@ Globalisation
A: Explain two factors that have led to greater globalisation.
E: Discuss whether globalisation has been good for developing countries.
+ Cheaper transport and communication let firms make and sell all over the world
+ Lower trade barriers and freer movement of capital have raised trade and investment
- Foreign firms bring jobs and skills, but may pay low wages and send profits home
- The gains depend on education, good government and the kind of goods made
= Globalisation is the growing links between the world's economies through trade, investment, people and ideas. One factor is lower transport and communication costs. Large container ships carry goods cheaply, and the internet lets a firm control a factory on another continent. A second factor is trade liberalisation. World trade talks and trading blocs have cut tariffs, so firms can sell abroad more easily and split production between countries. A phone, for example, may be designed in one country, use parts from several others and be put together in a fifth. Firms do this to use lower wages or special skills, which cuts their average costs and raises trade between countries.
~ For developing countries this has brought foreign direct investment, jobs in factories and a chance to export. Vietnam is one example: exports of clothes and electronics have helped to cut poverty. However, the gains are uneven. Multinationals may pay low wages, harm the environment and move away when costs rise. Profits often go back to the home country. Countries that export only raw materials have gained less than those that make goods. The result depends on whether the government taxes firms and spends the money on schools and roads. Globalisation has helped many developing countries to grow, but good policy decides how many people share the gain.
@ Inequality and the Lorenz curve
A: Explain two causes of income inequality in a developed country.
E: Discuss whether a more progressive tax system is the best way to reduce inequality.
+ Different skills and MRP give different wages, and new technology raises the demand for skilled workers
+ Wealth brings income such as rent and dividends, so inequality can pass from parents to children
- High top tax rates may reduce the reason to work or lead people to move or avoid tax
- Better education or benefits may do more in the long run
= Income is a flow of money, such as wages; wealth is a stock of assets, such as houses and shares. One cause of income inequality is differences in skills. New technology raises the demand for programmers but replaces some routine jobs, so the gap in wages grows. A second cause is unequal wealth. People who own property and shares get rent and dividends on top of their wages. They can also pay for better schooling, so their children earn more. Wealth can be passed on when parents die, so the gap may grow from one generation to the next. On a diagram, the Lorenz curve moves further from the line of equality.
~ A progressive tax takes a larger percentage from people with higher incomes. It narrows the gap in disposable income and pays for benefits and services, and the Lorenz curve moves nearer to the line of equality. However, very high rates may lead some people to work less, move abroad or avoid tax, so revenue may fall, as the Laffer curve suggests. A tax alone does not deal with the cause, which is often a lack of skills. Spending on early education can raise earnings but takes many years. The best answer is probably a moderate rise in tax with the money used for education and benefits.
@ Strategies for development
A: Explain how foreign direct investment could help a low-income country to develop.
E: Discuss whether foreign direct investment is the best way for a low-income country to develop.
+ FDI fills the savings gap, so investment, jobs and incomes rise
+ New skills and technology spread to local firms, so productivity rises
- Profits may leave the country, and jobs may be low paid
- Education, stable government and roads may matter more
= Foreign direct investment (FDI) is when a firm from another country sets up or buys a business. Low-income countries often have low saving, so there is little money for investment. FDI fills this gap, as the Harrod-Domar model suggests. The new factory gives jobs and wages, and the multiplier spreads this income to local shops. Workers learn new skills, and local suppliers may copy better methods, so productivity rises. The government gets more tax revenue, which it can spend on health and education, so the HDI may rise as well as GDP.
~ However, the firm may send its profits home, pay very little tax and use few local suppliers. The jobs may be low skilled, and the firm may leave if wages rise. FDI also goes mostly to countries that already have roads, power and stable government. Aid for schools and health may help the poorest countries more at first. FDI is most useful when the government makes firms train local people; it is not enough alone.
@ Role of the central bank
A: Explain two ways in which a central bank can help to keep the financial system stable.
E: Discuss whether a central bank can prevent a financial crisis.
+ Lender of last resort: it lends to banks that are short of cash, so panic does not spread
+ Rules on capital and liquidity mean that banks can survive losses
- Moral hazard: banks may take more risk if they expect a rescue
- Risk can move to firms that are not regulated, and shocks are hard to predict
= A central bank, such as the Bank of England, manages money and watches over the financial system. One way is by acting as lender of last resort. If many people take out their money at once, a sound bank may run out of cash. The central bank lends to it, so it can pay people, and fear does not spread to other banks. A second way is regulation. Banks must hold enough capital to cover losses and enough liquid assets to meet withdrawals. They are also tested to see whether they would survive a deep recession. This makes a failure less likely.
~ However, if banks think they will always be rescued, they may take more risk. This is moral hazard. Tight rules may also push risky lending to firms that are less closely watched. A crisis can start abroad, as in 2007 to 2008, when losses on US home loans spread around the world. A central bank can make a crisis less likely and less severe, but it cannot remove the risk completely.
@ Regulation and privatisation
A: Explain how privatisation could affect the efficiency of an industry.
E: Discuss whether the water industry should be run by private firms.
+ The profit motive gives a reason to cut costs, so X-inefficiency falls
+ Shareholders and capital markets put pressure on managers and give access to finance
- Water is a natural monopoly, so a private firm could charge high prices or underinvest
- It depends on how strong the regulator is
= Privatisation is the sale of a state-owned firm to private owners. State firms may have weak reasons to cut costs, because losses are covered by taxpayers. Private owners want profit, so managers look for waste, use new technology and cut average costs. X-inefficiency falls. The firm can also raise money for investment by selling shares, with no limit from the government's budget. If the industry is opened to competition as well, firms must keep prices low and improve quality to keep customers. In this way, lower costs may lead to lower prices for consumers as well as higher profit for the owners.
~ However, water needs one network of pipes, so it is a natural monopoly with no real competition. Private owners may raise bills, pay high dividends and spend too little on leaks and clean rivers. A regulator can set price caps and quality targets, but it may lack information or be too close to the firms. State ownership can put health and the environment first, but may lack money. Private ownership can work only with a strong regulator; where that is missing, public ownership may be better.
@ Trading blocs and the WTO
A: Explain how joining a customs union could affect trade between countries.
E: Discuss whether a country gains from joining a customs union.
+ Trade creation: buying moves from dear domestic goods to cheaper ones from members
+ Trade diversion: buying moves from cheap outside goods to dearer ones from members because of the common tariff
- Firms gain a larger market and economies of scale
- The country cannot make its own trade deals
= A customs union is a group of countries with free trade between them and a common external tariff on goods from outside. When a country joins, tariffs on members' goods go. Buyers switch from dear domestic goods to cheaper goods from other members. This is trade creation, and it raises welfare because goods come from the lower-cost producer. However, the common tariff may make goods from outside dearer. Buyers may switch from a cheap outside producer to a dearer one inside. This is trade diversion, and it lowers welfare. The overall effect on trade depends on which of the two is larger.
~ The net gain depends on which effect is larger. It is likely to be larger if the members already trade a lot, are close to each other and had high tariffs before. Firms also sell to a bigger market, so they gain economies of scale and face more competition. On the other hand, the country must accept the common tariff and cannot sign its own trade deals. A small country near large trading partners is likely to gain; a country that trades mostly with the rest of the world may not.
@ Public sector finances: deficit and debt
A: Explain why a government's budget deficit is likely to rise in a recession.
E: Discuss whether a government should always try to balance its budget.
+ Automatic stabilisers: tax revenue falls and spending on benefits rises
+ The government may also choose to spend more to raise AD
- Borrowing for investment can raise growth and pay for itself
- High debt means high interest payments and an opportunity cost
= A budget deficit is when the government spends more than it receives in one year. The national debt is the total still owed from past years. In a recession incomes and profits fall, so the government collects less income tax, corporation tax and VAT. At the same time more people are unemployed, so spending on benefits rises. These automatic stabilisers make the deficit larger without any new decision. The government may also choose to spend more on roads or cut taxes to raise AD. This is discretionary fiscal policy, and it adds to the deficit.
~ Trying to balance the budget in a recession would mean cutting spending or raising taxes just when demand is weak, so the recession could get worse. Borrowing to build railways or train workers may raise LRAS and future tax revenue. However, a large debt has a cost: interest payments could have paid for schools, and lenders may ask for higher rates if they lose trust. A government should aim to balance day-to-day spending over the whole cycle, not every year.
`;
  const BUS = `
@ Mission and objectives
A: Analyse how clear objectives could help a fast-growing chain of coffee shops.
E: Assess the importance of clear objectives to a fast-growing chain of coffee shops.
+ Objectives give all shops the same direction, so decisions are quicker and work together
+ SMART targets let managers measure progress and motivate staff
- Objectives may become out of date when the market changes
- Money, staff and locations also decide success
= Objectives are targets that turn the mission into something a business can measure, such as opening 30 shops in two years. In a fast-growing chain, new managers join all the time. A clear objective tells each of them what matters most, so shops do not pull in different directions. For example, if the aim is growth, a manager knows to accept low profit in the first year. Clear targets also let head office compare results with the plan. If a shop is behind, action can be taken early. Staff can see what they are working for, which may raise motivation and lead to better service and repeat custom.
~ However, objectives alone do not bring success. If the chain cannot find good sites or enough cash, even a clear target will be missed. A target that is too high may push managers to open shops in poor locations. If coffee prices or tastes change, the objective must change too. Clear objectives are very important here because the business is growing quickly and is spread out, but only if they are realistic and reviewed often.
@ Business types and ownership
A: Analyse the benefits to a family bakery of changing from a sole trader to a private limited company.
E: Assess whether a family bakery should change from a sole trader to a private limited company.
+ Limited liability protects the owner's own home and savings
+ Shares can be sold to family and friends, so there is more finance for growth
- More paperwork, and accounts can be seen by the public
- The owner may have to share control and profit
= A sole trader has unlimited liability, so if the bakery fails the owner could lose their home. A private limited company is a separate legal body, so shareholders can lose only the money they put in. This makes it less risky to borrow for a second shop, and the owner may be more willing to grow. A company can also sell shares to family and friends. This brings in money that does not have to be paid back and carries no interest, so cash flow is safer than with a loan. Suppliers and banks may also trust a company more, which can mean better credit terms.
~ However, a company must file accounts each year, which costs time and money, and rivals can see them. New shareholders may want a say in decisions and a share of the profit. If the bakery is small, has few debts and does not plan to grow, these costs may be larger than the benefit. A bank may still ask the owner to promise their home for a loan. The change is a good choice if the owner wants to expand, and much less useful if they do not.
@ Stakeholders
A: Analyse how a decision to close a loss-making factory could affect two stakeholder groups.
E: Assess whether a business should put its shareholders before its other stakeholders.
+ Shareholders may gain, as cutting losses raises profit and dividends
+ Employees lose jobs and income, and the local area may suffer
- Treating staff and customers well may raise long-run profit
- It depends on the ownership, aims and time scale of the business
= Stakeholders are people who are affected by a business. Shareholders want a good return. If the factory loses £2m a year, closing it raises total profit by a similar amount, so dividends and the share price may rise. Employees want secure jobs and pay. They will lose their income, and in a small town it may be hard to find new work. Those at other sites may fear that they are next, so motivation falls and good workers leave. This could raise recruitment costs and lower quality, which in the end may harm the shareholders too.
~ Putting shareholders first can be right, because they own the business and take the risk. Without profit there are no jobs at all. However, stakeholders' needs are often linked. A firm that treats staff badly may face strikes, bad publicity and lost sales. A firm looking at the next few months may choose shareholders; one that plans for ten years will often find that looking after staff and customers is also best for owners. Shareholders should come first only when a decision does not damage the groups that create the profit.
@ The external environment
A: Analyse how a rise in interest rates could affect a business that builds new houses.
E: Assess the likely effects of a rise in interest rates on a business that builds new houses.
+ Mortgages cost more, so demand for new houses falls
+ The builder's own loans cost more, so profit and cash flow fall
- The effect depends on the size of the rise and how much the firm has borrowed
- Shortage of homes or government help may keep demand up
= A new house is a very large purchase, and most buyers need a mortgage. When interest rates rise, monthly payments go up, so fewer people can afford to buy. Demand falls, and the builder may have to cut prices or leave houses unsold. This lowers revenue. House builders also borrow a lot, because they pay for land and workers long before a house is sold. A higher interest rate raises their finance costs, so profit falls. Unsold houses keep cash tied up, so the firm may struggle to pay suppliers and may delay new projects.
~ However, the size of the effect depends on how far rates rise. A rise of 0.25% may change little, but one of 3% could stop many buyers. A builder with little debt can wait until rates fall. Where homes are very scarce, demand may stay strong. Existing fixed-rate loans also delay the effect. The most serious effect is likely to be the fall in demand, because without sales even a firm with low debt has no income.
@ Management and leadership
A: Analyse how a more democratic leadership style could affect a design company with highly skilled staff.
E: Assess whether a democratic leadership style is always the best choice.
+ Staff ideas are used, so decisions and designs may be better
+ Being trusted meets needs for esteem, so motivation and retention rise
- Decisions take longer, which is a problem in a crisis
- New or low-skilled staff may need clear orders
= A democratic leader asks staff for their views before a decision is made. In a design company, staff have expert knowledge that the manager may not have. If they help to choose projects and methods, better ideas are likely and mistakes may be spotted early. Quality rises, so clients come back. Being listened to also meets the need for esteem that Maslow and Herzberg describe. Staff feel trusted and are more motivated, so productivity rises. Fewer of them leave, which saves the cost of finding and training new designers.
~ However, discussion takes time. If a client needs an answer in an hour, a quick decision by the leader may be better. In a factory with safety rules or a business with many new staff, an autocratic style may be safer. The leader's own skill matters too: asking for views and then ignoring them can lower morale. The best style depends on the staff, the task and the time available. For skilled, creative staff democratic leadership is usually best, but good leaders change their style with the situation.
@ Decision making and decision trees
A: Analyse how a decision tree could help a business to choose between two new products.
E: Assess the usefulness of decision trees to a business that is choosing between two new products.
+ It shows all the options, chances and money values, so managers think about risk
+ Expected values let the options be compared with numbers
- The chances and values are only estimates and may be biased
- It leaves out things that are not numbers, such as brand image or staff views
= A decision tree is a diagram that shows the options, the possible results, their probabilities and their value in money. For each product, the manager multiplies each result by its probability, adds these up and takes away the cost. This gives the net expected value. The product with the higher figure is, on average, the better choice. Drawing the tree makes managers think about what could go wrong, not only about success. It is also clear, so it can be used to explain the choice to directors or a bank.
~ However, the answer is only as good as the numbers. For a new product there is no past sales data, so the probabilities are guesses, and a manager who likes one product may use kinder figures. An expected value is an average: the business launches once, and the actual result could be a large loss. The tree also ignores how a product fits the brand. Decision trees are useful for a business with good data from similar launches, but they should support the decision, not make it.
@ Market research and sampling
A: Analyse how primary research could help a business that plans to sell vegan ready meals.
E: Assess the value of primary research to a new business that plans to sell vegan ready meals.
+ It answers the firm's own questions, such as the price people would pay
+ It lowers the risk of a costly failed launch
- It costs time and money, and a small or biased sample may mislead
- Secondary research may be cheaper and enough for a first view
= Primary research is new information that a business collects itself, for example through surveys and taste tests. A vegan food business can ask exactly what it needs to know: which meals people like, how much they would pay and where they shop. This helps it to design the right product and set a price that customers accept. It is also up to date and rivals do not have it. By testing before the launch, the firm can drop poor recipes and avoid paying for stock that nobody buys. This lowers the risk and may help it to get a bank loan.
~ However, primary research takes time and costs money that a new business may not have. If it asks only friends or people at a vegan fair, the sample is biased and the results look too good. People also say that they will buy and then do not. Secondary data, such as reports on the growth of vegan food, is quick and cheap. For this firm, primary research is very valuable for taste and price, but it should use secondary research first and a large enough sample.
@ Market positioning
A: Analyse how a clear position in the market could help a small hotel.
E: Assess whether a small hotel should position itself as a luxury hotel.
+ It stands out from chains, so it can charge more and rely less on low prices
+ Marketing can be aimed at the right customers
- A luxury position needs costly rooms, staff and training
- Demand may fall in a recession, as luxury goods are income elastic
= Market positioning is how customers see a product compared with its rivals. A small hotel cannot match the low prices of a large chain, because it has no economies of scale. If it is known for luxury or for a special theme, guests see it as different. Demand becomes less price elastic, so it can charge more for each room and earn a higher margin. A clear position also makes marketing cheaper, because the hotel can advertise only where its target guests look. All parts of the mix can then support the same image.
~ However, a luxury image must be real. The hotel needs excellent rooms and well-trained staff, which cost a lot before any guest arrives. Demand for luxury is income elastic, so bookings may fall sharply in a recession. If there is already a luxury hotel nearby, the gap may not exist. A market map and local research would show this. A luxury position is right if wealthy visitors come to the area and the owner has the finance; if not, a friendly mid-priced hotel may be safer.
@ The marketing mix (7Ps)
A: Analyse how a business could use promotion and price to launch a new energy drink.
E: Assess the importance of price in the marketing mix of a new energy drink.
+ A low opening price makes people try the drink and can win shelf space
+ Promotion through sport and social media builds a brand and loyalty
- If people see energy drinks as brands, image may matter more than price
- All parts of the mix must fit together
= A new energy drink enters a market with strong brands. Penetration pricing, a low price at the start, gives shoppers a reason to try it. As many buyers are young and have little money, demand may be price elastic, so sales could rise quickly. Promotion must reach the same people. Paying gamers or athletes to use the drink on social media creates an image and awareness at a lower cost than TV. As more people know and like the brand, demand becomes less elastic, so the firm can raise the price later without losing many customers.
~ However, a low price may make people think the drink is poor quality. The leading brands have high prices and still sell well, which suggests that image matters more. If the drink is not in shops where young people go, neither price nor promotion will help, so place is vital too. A low price also gives a thin margin and may start a price war. Price matters for the first purchase, but promotion and product decide whether people buy again.
@ Price and income elasticity
A: Analyse the benefits to a technology company of using price skimming for a new smartwatch.
E: Assess whether a technology company should use price skimming for a new smartwatch.
+ Early buyers pay more, so research costs are recovered quickly
+ A high price supports a high-quality image
- High profit attracts rivals and may limit sales
- Skimming works only if the watch has something new
= Price skimming means setting a high price at launch and lowering it later. Some people want the newest technology and will pay a high price, so their demand is inelastic. The company earns a high margin on each watch. This helps it to recover the large cost of research before rivals copy the idea. A high price also suggests high quality, which supports the brand. When sales to early buyers slow down, the price can be cut to reach the next group. The firm therefore earns more from each group than it would with one price.
~ However, skimming depends on the watch being different. If a rival sells a similar one for less, demand is elastic and few people will pay more. High profit also attracts new firms. Early buyers may feel cheated when the price falls after a few months. If the company wants a large market share quickly, for example to sell apps, penetration pricing may be better. Skimming is a good choice when the product is new and protected by a patent, but only for a short time.
@ Product life cycle
A: Analyse how a business could respond when a popular chocolate bar reaches the maturity stage.
E: Assess whether a business should spend money on extending the life of a popular chocolate bar.
+ Extension strategies, such as new flavours or packs, can raise sales again
+ A well-known brand costs less to promote than a new product
- Extensions may only delay the decline or take sales from the original
- Money may be better spent on new products
= In maturity, sales are at their highest but have stopped growing, and there are many rivals. The bar earns a lot of cash, because its launch costs were paid long ago. A business can use an extension strategy to keep sales up. It might add a new flavour, a smaller pack with fewer calories or sell in a new country. As customers already know the brand, they are likely to try the new version, so the promotion cost is lower than for a new product. Higher sales keep the factory busy, so fixed costs are spread over more bars and unit costs stay low.
~ However, a new flavour may take sales from the original bar and add little in total. If people are turning away from sugar, an extension only delays the decline. The money might earn more in a new healthy snack. Managers also cannot be sure which stage a product is in: a dip in sales may be short. The business should extend the bar while research shows that people still like the brand, and use some of the cash to develop its next product.
@ Lean production
A: Analyse the benefits to a car maker of using just-in-time production.
E: Assess whether a car maker should use just-in-time production.
+ Less stock means lower storage costs and less cash tied up
+ Problems are seen and fixed quickly, so waste falls
- A late delivery can stop the whole factory
- It needs reliable suppliers, good IT and trained staff
= Just-in-time (JIT) means that parts arrive only when they are needed. A car maker uses thousands of parts, many of them large and costly. With JIT it does not need big warehouses, so rent, insurance and handling costs fall. Less cash is tied up in stock, so liquidity is better and the money can be used elsewhere. With no spare stock to hide mistakes, faulty parts are noticed at once and the cause is fixed. Quality rises and waste falls. The firm can also change models quickly, because it has no large stock of old parts.
~ However, JIT makes the firm depend on its suppliers. A strike, bad weather or a delay at a port can stop the line, and each hour of lost output is very costly. Many car makers saw this when computer chips became scarce. Smaller, more frequent orders may also mean fewer bulk-buying discounts. JIT is a good choice where suppliers are near and reliable. For parts that are critical and hard to get, the firm should keep some buffer stock.
@ Quality management
A: Analyse how total quality management could benefit a maker of children's car seats.
E: Assess whether quality assurance is better than quality control for a maker of children's car seats.
+ Building in quality at each stage means fewer faults, less waste and fewer returns
+ A name for safety allows a higher price and builds trust
- Training and time cost money, and staff must believe in it
- A final check is still vital when a fault could harm a child
= Total quality management makes every worker responsible for quality at every stage. For car seats, a fault can cost a life, so quality is vital. If each worker checks their own work, mistakes are found early, before more parts are added. There is less scrap and rework, so unit costs fall. Fewer faulty seats reach shops, so there are fewer returns and legal claims. Parents care about safety more than price, so a strong name for quality makes demand less price elastic. Staff who are trusted may also feel more motivated.
~ However, training everyone takes time and money, and it fails if staff see it as extra work. Quality control, with trained inspectors at the end, finds faults but does not prevent them, so waste is higher. Yet with a product this important, relying only on workers would be risky. Assurance is better for cutting cost and preventing faults, but this firm should still test finished seats, because the cost of one missed fault is so high.
@ Capacity utilisation
A: Analyse the effects on a theme park of operating at a low level of capacity utilisation.
E: Assess the ways in which a theme park could increase its capacity utilisation in winter.
+ Fixed costs are spread over fewer visitors, so the unit cost is higher
+ Low use may harm atmosphere and staff morale
- Lower prices or events can bring in visitors, but may reduce the margin
- Closing part of the park cuts costs instead of raising demand
= Capacity utilisation is actual output as a percentage of the maximum possible output. A theme park has very high fixed costs, such as rides, land and insurance. If it can take 10,000 people a day but only 3,000 come, use is 30%. Each visitor must then cover a larger share of the fixed costs, so the cost per visitor is high and profit is low. An empty park may also feel dull, so visitors do not return, and staff with little to do may lose motivation. Service then gets worse, which harms the name of the park and cuts visitor numbers again. With low profit, there is less money for new rides.
~ Special events, such as a Christmas market, or cheaper tickets for schools could raise the number of visitors and spread the fixed costs further. However, a price cut works only if demand is elastic, and in cold, wet weather it may not be. Events cost money to set up and may bring people who spend little. Another way is to close some rides in winter and hire fewer staff, which cuts costs without needing more visitors. Low use also gives time for repairs. Events are likely to be the best way, because they give people a new reason to come, but the park should compare the extra revenue with the extra cost.
@ Supply chains
A: Analyse how a close relationship with its suppliers could benefit a supermarket.
E: Assess whether a supermarket should rely on a small number of large suppliers.
+ Better quality, faster delivery and shared planning cut waste
+ Large orders bring bulk discounts and lower unit costs
- If one supplier fails, shelves are empty
- Large suppliers have more bargaining power
= A supermarket sells fresh food, so it needs quick and reliable deliveries. With a close relationship, it can share sales data with suppliers, who then plan their output. Less food is thrown away and shelves stay full, so customers are happy. Suppliers who trust the supermarket to stay loyal may invest in better packing or new products. Buying large amounts from a few suppliers also brings bulk discounts. Unit costs fall, so the supermarket can cut prices or earn a higher margin. In a market with strong price competition, this can be a real advantage.
~ However, relying on a few suppliers is risky. If a large farm has a disease or a lorry strike, the supermarket has no other source ready. A large supplier also knows it is needed, so it may ask for higher prices, as Porter's five forces suggests. Customers may want local or special products that only small suppliers make. The supermarket should use a few large suppliers for basic goods, and keep second suppliers for the most important items.
@ Break-even analysis
A: Analyse how break-even analysis could help a person who plans to open a small gym.
E: Assess the usefulness of break-even analysis to a person who plans to open a small gym.
+ It shows how many members are needed to cover costs, so the owner can judge if it is realistic
+ "What if" changes to price or cost can be tested, and it supports a loan application
- It assumes that price and variable cost per unit stay the same
- The figures are forecasts, and it says nothing about demand or cash flow
= Break-even is the output at which total revenue equals total costs. If the gym has fixed costs of £6,000 a month, charges £35 and has a variable cost of £5 a member, the contribution is £30. It needs £6,000 ÷ £30 = 200 members to break even. The owner can compare this with local research. If only 150 people are likely to join, the plan must change. They can also test what happens if the price rises to £45, when only 150 members are needed. This helps the owner to set the price and to show a bank that the plan has been thought through.
~ However, the model assumes that every member pays the same and that costs do not change. In fact, a gym may offer student prices, and more members may mean more staff. The figures are forecasts, so they could be wrong. It also ignores cash flow: the gym may reach 200 members only after a year and run out of cash before then. Break-even is a useful first test for a gym because fixed costs are high, but the owner also needs research and a cash flow forecast.
@ Cash flow forecasting
A: Analyse the possible causes of cash flow problems for a fast-growing toy maker.
E: Assess the ways in which a fast-growing toy maker could improve its cash flow.
+ It pays for materials and staff months before shops pay
+ Overtrading: rapid growth needs more stock and workers
- An overdraft is quick and flexible but costly
- Selling debts or asking for faster payment may upset customers or cut profit
= Cash flow is the movement of money into and out of a business. A toy maker sells most in December but must buy materials and pay workers from the summer. Shops may take 60 or 90 days to pay. Cash therefore leaves long before it comes in. Fast growth makes this worse, because each bigger order needs more materials and staff. This is overtrading: the firm is profitable on paper but cannot pay its bills. A new shop may also fail and never pay, which is a bad debt. If the firm cannot pay its workers or suppliers on time, deliveries may stop, so it misses the Christmas sales that it depends on.
~ It could agree an overdraft to cover the autumn, sell its invoices to a debt factor for cash now, or ask suppliers for a longer time to pay. An overdraft fits a seasonal gap well, because interest is paid only when it is used, but the bank can ask for it back at any time. Debt factoring gives cash at once but takes part of the profit. Asking shops to pay faster costs nothing, but large shops have power and may refuse. The problem comes back every year, so the firm should plan with a cash flow forecast and agree an overdraft early. It should also grow more slowly if it cannot fund larger orders.
@ Profitability ratios
A: Analyse how ratio analysis could help an investor to judge a chain of restaurants.
E: Assess the usefulness of ratio analysis to an investor who is thinking of buying shares in a chain of restaurants.
+ Profit margins and ROCE show how well the firm turns sales and capital into profit
+ The current ratio and gearing show whether it can pay its debts
- Ratios use past figures and may be affected by accounting choices
- They leave out food quality, managers and changes in tastes
= Ratios compare figures in the accounts so that firms of different sizes can be judged. ROCE shows the operating profit as a percentage of the capital used. If the chain earns 12% and the bank pays 4%, the extra return may be worth the risk. Gearing shows how much of the capital is long-term debt. A chain with gearing of 70% must pay a lot of interest, so a fall in sales could be dangerous. The investor can compare these over several years and with rival chains, and so see trends that single figures hide.
~ However, ratios look backwards. Last year's profit does not show that a new rival has opened or that customers now prefer home delivery. Accounts can also be shown in the best light. A low current ratio may look bad, but it is normal for restaurants, because customers pay at once and stock is small. Ratios are a good start and can warn of danger, but the investor should also look at the market, the managers and the quality of the food.
@ Budgets and variances
A: Analyse how setting budgets could help the managers of a hospital.
E: Assess the value of budgets to a small business in its first year.
+ They control spending and help to use money where it is most needed
+ Comparing actual with budgeted figures (variances) shows problems early
- With no past data, a first budget may be very inaccurate
- A tight budget can harm quality or motivation
= A budget is a financial plan for future income and spending. In a large hospital, each department gets a budget, so managers know what they can spend. This stops overspending and makes them think about what matters most. At the end of each month, actual spending is compared with the budget. An adverse variance on agency staff, for example, shows that action is needed, perhaps by hiring permanent nurses. Managers who meet their budget may also feel proud of it, so clear targets can raise motivation.
~ A new small business gains in a similar way: a budget shows when spending is running ahead of income, before the cash is gone. However, a new business has no past figures, so its sales budget may be little more than a guess. If sales are far below it, all the spending plans are wrong too. Following a budget too closely may also mean missing a good chance, such as cheap equipment. Making budgets takes time that a small owner may not have. They are still valuable, because cash is short in the first year, but they should be checked and changed each month.
@ Sources of finance
A: Analyse the benefits to a new technology business of using venture capital.
E: Assess whether a new technology business should use venture capital to pay for its growth.
+ Large sums without monthly repayments, even with no profit yet
+ Investors bring advice and contacts
- The founders give up a share of the business and some control
- A bank loan keeps control but needs security and interest
= Venture capital is money from investors who buy a share of a young, risky business. A new technology firm often has no profit and few assets, so banks may refuse a loan. A venture capitalist accepts the risk in return for shares. There are no monthly repayments, so cash can go into developing the product. The investor also has experience of growing similar firms and can introduce customers and skilled managers. This makes success more likely, and it may help the firm to raise more money later.
~ However, the investor may want 30% of the shares or more and a seat on the board. The founders lose part of the future profit and may be pushed to sell the business in a few years. If growth can be slower, using profit or a small loan would keep control. In technology, though, being first often matters, and slow growth may let a rival win. Venture capital is a good choice if speed is vital and the founders accept shared control.
@ Workforce planning
A: Analyse how workforce planning could help a chain of care homes.
E: Assess the importance of workforce planning to a chain of care homes.
+ It forecasts how many staff and which skills are needed, so gaps are filled in time
+ Fewer agency staff and less overwork lower costs and raise quality
- Forecasts may be wrong when demand or laws change
- Pay and conditions may matter more if few people want the job
= Workforce planning means working out how many staff, and with what skills, a business will need, and how to get them. The number of older people is rising, so a chain of care homes will need more carers. If it plans two years ahead, it can train carers and recruit nurses before new homes open. It then uses fewer agency workers, who cost far more per hour. Residents see the same faces and get better care, so the chain keeps a good name and high occupancy. Staff are less overworked, so fewer leave.
~ However, a plan does not create workers. If pay is low and the work is hard, posts will stay empty however good the plan is. A sudden change, such as a new immigration rule or an illness that spreads, can make forecasts wrong. Still, care homes must by law have enough staff, so running short could mean closure. Workforce planning is therefore very important here, but it must be combined with better pay and training.
@ Organisational design
A: Analyse the effects on a large retailer of moving from a tall to a flatter structure.
E: Assess whether a large retailer should remove a layer of middle managers.
+ Fewer layers mean faster communication and lower salary costs
+ Wider spans of control give staff more responsibility, which may motivate them
- Managers may be overworked, and staff may lack support
- Redundancies cost money and lower morale in the short run
= A flatter structure has fewer layers and wider spans of control. For a large retailer, messages pass through fewer people, so shop managers learn about changes sooner and head office hears about problems faster. The firm also saves the salaries of the managers who leave. Those who remain cannot watch everyone closely, so they must delegate. Shop staff then make more decisions, such as which local goods to stock. This responsibility is a motivator for Herzberg, so service may improve and staff may stay longer. Lower costs and better service together can help the retailer to compete with online shops.
~ However, each manager now has more people to look after, so some may be overworked and give less support. Staff may not want more responsibility without more pay. There are redundancy costs, and people may fear for their jobs. There are also fewer posts to be promoted to, so ambitious staff may leave. The change is right if staff are well trained and good IT is in place; if shops have many new workers, it could lower standards.
@ Employer-employee relations
A: Analyse how good relations with its employees could benefit an airline.
E: Assess whether an airline should always try to avoid a strike by agreeing to a trade union's demands.
+ Fewer strikes and lower staff turnover protect revenue and quality
+ Staff who are listened to accept change more easily
- Higher pay raises costs and may lead to more demands
- It depends on the cost of the strike compared with the cost of the deal
= An airline depends on its pilots and cabin crew, and a strike stops flights at once. It then loses ticket sales, pays for hotels and refunds, and damages its name. Good relations, with regular talks and fair pay, make strikes less likely. Crew who feel respected give better service, so passengers return. When the airline needs to change working hours, staff who trust managers are more likely to accept. Fewer pilots leave, which matters because training a new one is very costly. With fewer delays and lower costs, the airline can protect its profit in a market where margins are thin.
~ However, agreeing to every demand is not wise. If pay rises by 10% but productivity does not, costs go up and rival airlines can charge less. It may also show the union that threats work. The airline should compare the cost of a strike with the cost of the deal over several years. An independent body such as Acas can help the two sides to meet in the middle. It should try hard to avoid a strike, most of all in summer, but through fair talks and not by always giving in.
@ Corporate strategy
A: Analyse the benefits to a bicycle maker of having a clear long-term strategy.
E: Assess the difference that a clear long-term strategy could make to the success of a bicycle maker.
+ Resources go to the most important aims, and departments work together
+ It helps the firm to prepare for change, such as electric bikes
- Plans may be wrong if the market changes quickly
- Carrying out the plan well matters as much as the plan
= Strategy is a long-term plan to reach the objectives of the whole business. Tactics are the short-term actions that support it. If a bicycle maker decides to lead in electric bikes, each department knows what to do. Research works on batteries, finance saves for a new line and human resources hires engineers. Money is not wasted on projects that do not fit. By looking several years ahead, the firm can act before rivals do. Shareholders and banks can also see where the business is going, so it may be easier to raise finance.
~ However, a strategy is based on forecasts. If a new law bans some electric bikes, or a fuel price fall cuts demand, a fixed plan could do harm. Many good strategies fail because staff do not support them or managers do not carry them out. Smaller rivals with no formal plan may react faster. A clear strategy can make a large difference in a market that is changing, as long as the firm reviews it often and has the skills to deliver it.
@ Ansoff's matrix
A: Analyse the risks to a UK clothing retailer of a market development strategy.
E: Assess whether a UK clothing retailer should choose market development or product development.
+ Market development: same products in new countries, so tastes, laws and rivals are unknown
+ Product development: new products for known customers, so the brand helps but research costs money
- The choice depends on whether the home market is still growing
- A partner or online sales can lower the risk of going abroad
= Ansoff's matrix compares four ways to grow. Market development means selling existing products in new markets. For a UK clothing retailer this could mean opening in India. The risk is that sizes, tastes and weather differ, so clothes that sell in Leeds may not sell in Delhi. The firm also has to learn new laws and compete with local brands that people already know. A mistake could mean unsold stock and expensive leases. Product development means selling something new, such as shoes, to current customers. The firm knows these people, but it has no experience in making the product.
~ If the UK market is saturated, market development offers more growth. The firm can lower the risk by selling online first or by working with a local partner. Product development is safer when customers are loyal and trust the brand. The size of the firm's cash reserves matters too, as stores abroad cost far more than a new range. With a strong brand and little experience abroad, product development is the better first step, followed by online sales in one new country.
@ Porter's five forces
A: Analyse how the bargaining power of buyers could affect a small farm that supplies supermarkets.
E: Assess which of Porter's five forces is likely to have the biggest effect on a small farm that supplies supermarkets.
+ A few large buyers can push down prices and ask for strict quality, so margins fall
+ Rivalry is high, because many farms sell the same product
- The farm can lower buyer power by selling direct or making a special product
- Suppliers' power over seed and fuel prices matters too
= Porter's five forces model looks at how competitive, and so how profitable, an industry is. Buyers have power when they are few and large and can switch easily. A small farm may sell most of its milk to one supermarket. The supermarket can buy from hundreds of other farms, so it can demand a low price. The farm cannot refuse, because it would lose most of its income. Its margin falls, and it may have to wait longer for payment, which hurts cash flow. It may then have no money to invest in better machines.
~ Rivalry between farms is also strong, because milk is the same from every farm. But it is this rivalry that gives buyers their power, so the two are linked. The power of suppliers of feed and fuel can also cut profit when world prices rise. The threat of new farms is low, because land is costly. Buyer power is likely to be the biggest force, because it sets the price the farm receives. The farm could weaken it by making its own cheese and selling direct.
@ SWOT and PESTLE
A: Analyse how a SWOT analysis could help a family-run toy shop.
E: Assess the usefulness of a SWOT analysis to a family-run toy shop.
+ It matches strengths, such as expert staff, with opportunities, such as events for children
+ It shows weaknesses and threats, such as online rivals, early
- It is only a list if nobody ranks the points or acts on them
- The owners may be biased about their own shop
= A SWOT analysis looks at internal strengths and weaknesses and at external opportunities and threats. A family toy shop may find that its strength is friendly, expert advice, and its weakness is higher prices. The threat is large online shops, and an opportunity is parents who want activities for children. Putting these together suggests a strategy: do not compete on price, but use expert staff to run play sessions that an online shop cannot copy. The analysis is quick and cheap, so even a small shop can do it, and it brings the family together to agree on a plan.
~ However, a SWOT does not say which point matters most or what to do. The owners may list strengths that customers do not see. It is also a picture of one moment, and the market can change within months. It needs facts from customers and sales data to be of real use. For a small shop with little money for research, it is a useful start, but its value depends on whether it leads to action.
@ Growth: organic and inorganic
A: Analyse the benefits to a chain of dental clinics of growing organically.
E: Assess whether a chain of dental clinics should grow organically or by taking over a rival.
+ Organic growth is slower but keeps control, culture and quality
+ A takeover brings clinics, staff and patients at once
- Takeovers often fail because of culture clashes and a high price
- The choice depends on how quickly rivals are growing and on finance
= Organic growth comes from inside the business, for example by opening new clinics with its own profit. The chain can choose each site with care and train new dentists in its own way, so quality stays high. It grows at a speed that managers can control, and there is little debt, so gearing stays low. There is no clash of cultures. Patients trust a clinic where the care is always good, so they stay and tell their friends. This brings steady growth without a large cost for advertising.
~ A takeover is much quicker. The chain gets working clinics, trained dentists, who are hard to find, and patients from the first day. It may also gain economies of scale in buying equipment. However, a rival's owners will want a high price, and the chain may pay too much. Dentists who do not like the new owners may leave and take patients with them. On the other hand, organic growth may be too slow if rivals are buying up all the good sites. If skilled dentists are the main shortage, a takeover may be the only way to grow quickly. If the chain's strength is its quality of care, organic growth protects it better.
@ Organisational culture
A: Analyse how a poor organisational culture could affect a bank.
E: Assess how difficult it would be for a new chief executive to change the culture of a bank.
+ A culture that rewards sales at any cost can lead to mis-selling, fines and lost trust
+ Good staff leave, so costs rise
- Culture is made of habits and beliefs, so it changes slowly and people resist
- New rewards, training and the leader's own example can help
= Culture is "the way we do things here": the shared values and habits of staff. In a bank where only sales are praised, staff may push customers to buy products that they do not need. The bank may then face large fines and must pay customers back. News spreads, trust falls and people move their money. Honest staff may not want to work there, so labour turnover and recruitment costs go up. The bank may report high profit for a short time, but its long-term position gets weaker.
~ A new chief executive can change bonus rules at once, but beliefs change slowly. A bank has thousands of staff in many branches, and those who did well under the old culture will resist. If the leader only talks and does not act, nothing will change. However, a crisis can help: after a large fine, people can see why change is needed. It is likely to be very difficult and to take years, but it is possible if rewards, training and hiring all support the new values.
@ Risk and contingency planning
A: Analyse the benefits to an online retailer of planning for a failure of its website.
E: Assess whether contingency planning is worth its cost for an online retailer.
+ A backup system and clear roles cut the time that sales are lost
+ Customers and suppliers are told quickly, so trust is protected
- It costs money and time for an event that may never happen
- Not every risk can be foreseen
= Contingency planning means preparing for events that are unlikely but would cause serious harm. An online retailer takes all its orders through its website. If it fails on a busy day, revenue stops at once. With a plan, a backup server takes over, and staff know who should tell customers and the press. The website is back sooner, so fewer sales are lost. Customers who get honest news are more likely to come back. The plan may also lower the cost of insurance, and it makes managers look for weak points before they cause harm.
~ However, backup systems and training cost money each year, and the plan may never be used. Some events cannot be foreseen, and a plan that is out of date gives false comfort. For a tiny retailer with a few orders a day, a simple plan may be enough. For a large one, an hour offline could cost more than years of planning. Contingency planning is worth its cost when the event would be very harmful, as here, and should be kept in proportion to the size of the risk.
@ International trade
A: Analyse how a new tariff on UK cars in a foreign market could affect a UK car maker.
E: Assess the ways in which a UK car maker could respond to a new tariff on its cars in a foreign market.
+ The price abroad rises, so sales fall, most of all if demand is elastic
+ The firm may absorb the tariff, but its margin falls
- Building a factory abroad avoids the tariff but is slow and costly
- Selling to other countries spreads the risk
= A tariff is a tax on imports. If a foreign country puts 20% on UK cars, a car that cost £30,000 could now cost £36,000 there. Buyers can switch to local cars, so demand is likely to be elastic and sales fall. The UK factory makes fewer cars, so fixed costs are spread over fewer units and the unit cost rises. The firm could keep its price at £30,000 and pay the tariff itself, but its margin on each car would fall sharply. Either way profit is lower, and jobs in the UK may be at risk.
~ The firm could build a factory in that country. This avoids the tariff and cuts transport costs, but it takes years and costs a great deal. If the tariff may be removed by a new government, it would be a waste. A luxury car maker with a strong brand can pass on most of the tariff, because demand is less elastic. Finding new markets lowers the risk in the long run. In the short run the best response is to share the cost with buyers and to wait before building abroad.
@ Innovation and R&D
A: Analyse the benefits to a maker of vacuum cleaners of spending more on research and development.
E: Assess whether a maker of vacuum cleaners should spend more on research and development.
+ New features give a unique selling point, so it can charge more
+ Patents stop rivals from copying for up to 20 years
- R&D is costly, slow and often fails
- Money may be needed for marketing or for lower prices
= Research and development (R&D) means finding new ideas and turning them into products. If the firm invents a much quieter or cordless cleaner, customers see it as different. Demand becomes less price elastic, so the firm can charge more and earn a higher margin. A patent stops rivals from copying the idea for up to 20 years. New products also replace old ones that are in decline. Better production methods may come out of the research as well, which cuts unit costs. A name for innovation can attract talented engineers.
~ However, many projects never reach the shops, so the money may be lost. Results take years, while shareholders may want dividends now. If customers mainly choose by price, a clever feature will not sell. Small firms may do better by improving existing products. In this market, leading brands have grown through new technology, so more R&D is likely to be right, as long as it is based on market research and the firm has enough cash for failures.
`;
  const PSY = `
@ Conformity
A: Discuss the effect of group size, unanimity and task difficulty on conformity.
+ Asch: conformity rose to about 32% with three confederates; a bigger group added little
+ One dissenter cut conformity, and a harder task raised it because people looked to others (ISI)
- Artificial task and a group of strangers, so it may not apply to daily life
- Only American men in the 1950s: culture and time may change the results
- Strong control, so cause and effect is clear
= Asch asked participants to match the length of lines while confederates gave wrong answers. With three confederates, conformity rose to about 32%, but adding more made little difference. When one confederate gave a different answer, conformity fell sharply, because the group was no longer unanimous. When the lines were closer in length, conformity rose, which suggests informational social influence: people look to others when they are unsure.
~ A strength is that these were controlled lab studies. Asch changed one variable at a time, so we can be more certain that it caused the change. However, judging lines is a trivial task, and there was no reason not to go along with others. People may act differently when the matter is important, so the findings may not apply to daily life. The sample was also limited: American men in the 1950s, a time when fitting in was valued. Studies in collectivist cultures have often found higher conformity, so the results may not apply to everyone. Later research supports the effect of task difficulty: Lucas et al. found that people conformed more on hard maths problems, although those who were confident in maths conformed less. This shows that personal factors matter too, which Asch did not study.
@ Obedience (Milgram)
A: Discuss Milgram's research into obedience.
+ 65% went to 450 volts, and all went to at least 300 volts
+ The setting, the experimenter and small steps made people obey
- Demand characteristics: they may have guessed that the shocks were fake
- Serious ethical issues: deception and distress
- Support from Hofling and later studies
= Milgram told 40 American men that they were in a study of memory. They had to give electric shocks to a learner for each wrong answer. The learner was a confederate and the shocks were fake. All participants went to at least 300 volts, and 65% went to the full 450 volts, although many showed great stress. Milgram concluded that ordinary people obey orders from an authority, even when it may harm someone.
~ One problem is internal validity. Orne and Holland argued that participants guessed the shocks were not real, so they were only acting. However, Milgram reported that most said they believed them, and their sweating and trembling support this. A second issue is ethics. Participants were deceived, so they could not give informed consent, and many were distressed. Milgram did debrief them, and most said they were glad to have taken part. A strength is support from other research. Hofling et al. found that 21 of 22 nurses were ready to follow a doctor's phone order to give too much of a drug, so the results may apply to real workplaces. But when nurses knew the drug and could talk to others, obedience was far lower, so the situation matters a great deal.
@ Minority influence
A: Discuss the role of consistency, commitment and flexibility in minority influence.
+ Consistency makes others think again; commitment shows real belief; flexibility avoids seeming rigid
+ Moscovici: a consistent minority changed 8.4% of answers, an inconsistent one 1.25%
- Support for deeper processing (Martin et al.)
- Artificial tasks, such as naming the colour of slides
- In real life minorities also differ in power and status
= Minority influence is when a small group changes the views of a larger one. Moscovici showed blue slides to groups of six, in which two confederates called them green. When the two were consistent, others agreed on 8.4% of trials; when they were not, only 1.25%. Commitment, such as taking risks for the cause, makes people pay attention. Flexibility matters too, because a group that never gives way looks unreasonable.
~ There is support for the idea that minorities lead to deeper thinking. Martin et al. found that people who heard a view from a minority were less likely to change their minds later than those who heard it from a majority. This suggests that the message had been thought about more. However, the tasks are artificial. Naming the colour of a slide is far from campaigns for equal rights, where people have strong feelings and something to lose. The findings may therefore lack external validity. In addition, even the consistent minority changed only 8.4% of answers, so its effect looks small; although more people agreed in private than in public, so the real effect may be larger. Real minorities also differ in status and support, which these studies leave out.
@ Obedience (Milgram)
A: Discuss the authoritarian personality as an explanation of obedience.
+ Adorno: harsh parenting leads to respect for authority and anger towards weaker groups; measured by the F-scale
+ Elms and Milgram: obedient participants scored higher
- Correlation only, and education may explain both
- It can't explain obedience in whole countries
- The F-scale is easy to answer in one direction
= Adorno et al. said that some people obey because of their personality. Strict parenting with little love creates fear and anger, which the child cannot show to the parents. As adults they respect people in power and dislike those they see as weaker. Adorno measured this with the F-scale and found that high scorers admired status and held fixed, prejudiced views.
~ There is some support. Elms and Milgram found that participants who had gone to full shock scored higher on the F-scale than those who had refused. However, this is a correlation, so we can't say that personality caused the obedience. Low education may lead to both. The theory also can't explain why millions of people in one country obey, as in Nazi Germany; it is very unlikely that they all had the same personality. A situational explanation, or a shared social identity, fits better. The F-scale itself has a problem: every item is worded in the same direction, so a person who just tends to agree gets a high score. This lowers the validity of the evidence. The theory may explain some of the differences between people, but the situation seems to be more powerful.
@ Social change
A: Discuss locus of control as an explanation of resistance to social influence.
+ Internals believe they control their lives, so they take responsibility and resist more
+ Externals believe in luck or other people
- Support: Holland found more internals resisted in a Milgram study
- Twenge: over time people became more external but also more resistant
- It matters mainly in new situations
= Rotter suggested that people differ in locus of control. People with an internal locus believe that what happens depends on their own actions. Those with an external locus believe it depends on luck, fate or others. Internals are more likely to resist pressure to conform or obey, because they take responsibility for what they do, are more confident and need less approval.
~ Research supports this. Holland repeated Milgram's study and found that 37% of internals did not go to the highest shock, compared with 23% of externals. This makes the explanation more valid. However, not all evidence agrees. Twenge et al. looked at American data over 40 years and found that people became more external but also more resistant to obedience. If the theory were right, resistance should have fallen. The change might be due to changes in society, but it still weakens the link. The role of locus of control may also be limited. Rotter said it matters mostly in new situations; in familiar ones, past experience is more important. A person who obeyed before is likely to obey again, whatever their locus. Social support may therefore be a stronger explanation.
@ Multi-store model of memory
A: Discuss the multi-store model of memory.
+ Sensory register, STM (about 7 items, up to 30 seconds, acoustic), LTM (very large, semantic); attention and rehearsal move information
+ Separate stores with different features
- HM and Baddeley's coding study support separate stores
- KF shows that STM is not one store
- LTM is not one store, and rehearsal is too simple
= Atkinson and Shiffrin described memory as three separate stores. Information from the senses goes into the sensory register. If we pay attention, it moves to short-term memory, which holds about 5 to 9 items for up to about 30 seconds and codes mainly by sound. With enough rehearsal it moves to long-term memory, which has a very large capacity and codes mainly by meaning.
~ Evidence supports separate stores. Baddeley found that people mixed up words that sound alike in short-term recall, but words with similar meanings in long-term recall. HM, whose hippocampus was removed, could not form most new long-term memories but had a fairly normal short-term memory. However, the model is too simple. The patient KF had poor short-term memory for words he heard but much better memory for what he saw. This suggests that STM has more than one part, as the working memory model says. Long-term memory also has several types: HM could learn new skills although he could not remember the practice. Finally, the amount of rehearsal is not all that matters. Craik and Watkins found that linking information to meaning works better than repeating it. The model was an important first step, but it does not show the full picture.
@ Multi-store model of memory
A: Discuss evidence for different types of long-term memory.
+ Episodic (events, with time), semantic (facts), procedural (skills)
+ Episodic and semantic need conscious effort; procedural does not
- HM and Clive Wearing: episodic damaged, procedural kept
- Brain scans show different areas
- Case studies lack control and are hard to generalise
= Tulving suggested that long-term memory has different stores. Episodic memory holds events from our lives, with a time and place, such as a birthday. Semantic memory holds facts, such as the capital of France. Procedural memory holds skills, such as riding a bike. We must try to recall the first two, but use procedural memory without conscious thought.
~ Case studies support this. Clive Wearing had severe amnesia after an infection and could not recall events from his life, yet he could still play the piano. This suggests that procedural memory is a separate store. Brain scans agree: Tulving et al. found that episodic and semantic tasks used different parts of the prefrontal cortex. However, case studies have limits. We do not know exactly how good the patient's memory was before the damage, and one person's brain may not be like others'. Some researchers also say that episodic and semantic memory are one system, because our facts often begin as events. There is a useful application: knowing that older people lose episodic memory in particular allowed Belleville et al. to design training that improved it. On balance, the evidence for a separate procedural store is strongest.
@ Cognitive interview
A: Discuss the use of the cognitive interview to improve the accuracy of eyewitness testimony.
+ Report everything, reinstate the context, change the order, change the perspective
+ Based on cues and different routes to the memory
- Köhnken: more correct information, but also more wrong information
- It takes time and training
- Some parts are more useful than others
= Fisher and Geiselman used what is known about memory to design the cognitive interview. Witnesses report everything, even small details. They put themselves back in the place and mood of the event, because these act as cues. They describe the events in a different order, which makes it harder to use expectations, and they say what another person would have seen.
~ Evidence shows that it works. Köhnken et al. combined many studies and found that it gave about 41% more correct information than a standard interview. However, incorrect details increased too, so police must treat the information with care. There are practical problems as well. The interview takes longer and needs special training, and many police forces can give only a few hours. As a result, officers may use only parts of it. This may not matter much: Milne and Bull found that using "report everything" and "reinstate the context" together gave better recall than any single technique. A shorter version could therefore be used. The cognitive interview is valuable for serious crimes, where more detail is worth the extra time and the risk of errors.
@ Attachment: caregiver-infant interactions
A: Discuss research into caregiver-infant interactions.
+ Reciprocity: each responds to the other's signals; interactional synchrony: actions mirror each other
+ Meltzoff and Moore: babies copied faces at 2 to 3 weeks; Isabella: more synchrony, better attachment
- Well-controlled filmed observations
- Hard to know if a baby's movement has meaning
- Socially sensitive for mothers who go back to work
= Babies and caregivers interact from birth. Reciprocity means that each person responds to the other, like taking turns. Interactional synchrony means that they do the same thing at the same time. Meltzoff and Moore found that babies aged two to three weeks copied an adult's facial expressions and gestures. Isabella et al. found that pairs with more synchrony had better quality attachment.
~ A strength is that these studies are often filmed. More than one observer can watch the film again, so small movements are not missed and reliability can be checked. Babies also do not know that they are being observed, so their behaviour is natural. However, it is hard to know what a baby's behaviour means. A baby who puts out its tongue may be copying or may just be moving its mouth, so we can't be sure that there is an intention. The observations also show what happens, not why it matters; although Isabella's finding suggests a link with later attachment, it is a correlation. The research is socially sensitive too, because it may suggest that mothers who return to work early harm their baby. It has been useful, though: training parents to respond to their babies has improved the quality of attachment.
@ Animal studies of attachment
A: Discuss animal studies of attachment.
+ Lorenz: goslings imprint on the first moving thing in a critical period
+ Harlow: monkeys chose the cloth mother, so comfort matters more than food; later social problems
- Hard to generalise from birds and monkeys to humans
- Large practical value in child care
- Ethics: serious, lasting harm
= Lorenz let half of a set of goose eggs hatch near the mother and half near himself. The second group followed him everywhere. This imprinting took place only within a critical period soon after hatching. Harlow raised baby monkeys with two model mothers, one of wire and one covered in cloth. They held on to the cloth mother, even when only the wire one gave milk, so contact comfort mattered more than food. As adults they had social problems.
~ A limitation is generalising to humans. Geese are birds, and their attachment is not like that of mammals, who show more emotion and can attach at any time in the first years. Monkeys are more similar to us, but human minds and cultures are still more complex. On the other hand, the studies have great practical value. They helped social workers to see that babies need warm care as well as food, and they improved the care of baby animals in zoos. Harlow's study also raises serious ethical issues. The monkeys suffered lasting harm, and some could not care for their own young. Some argue that the benefit to human babies justified this, but the study would not be allowed today. The findings also went against learning theory, which was important for later work by Bowlby.
@ Strange Situation
A: Discuss the Strange Situation as a way of measuring attachment.
+ Controlled observation of exploring, separation, stranger and reunion behaviour
+ Types: secure (B), insecure-avoidant (A), insecure-resistant (C)
- High reliability: Bick et al. found 94% agreement
- May be culture-bound
- May measure temperament, and a fourth type was missed
= Ainsworth watched how babies of about 12 to 18 months behaved in a room with their caregiver and a stranger, when the caregiver left and when they came back. Secure babies explore, are upset at separation and are easily comforted. Insecure-avoidant babies show little distress and avoid contact. Insecure-resistant babies are very upset but resist comfort when the caregiver returns.
~ A strength is high reliability. Bick et al. found that trained observers agreed on the type for 94% of babies, because the behaviours are clear and the setting is controlled. However, the test may be culture-bound. It was designed in the USA. In Japan, mothers and babies are rarely apart, so Japanese babies are very upset when left, and may be wrongly called insecure-resistant. The test may also not measure only attachment. Kagan argued that a baby's inborn temperament could explain how anxious it is. In addition, some babies do not fit any of the three types. Main and Solomon added a disorganised type, a mix of avoidant and resistant behaviour. This shows that the first system was incomplete. The test does predict later development, such as success at school and in friendships, which supports its validity.
@ Maternal deprivation
A: Discuss Bowlby's theory of maternal deprivation.
+ Long separation in the critical period (first 2½ years) harms intellectual and emotional development
+ 44 thieves study: 14 were affectionless, and 12 of these had been separated for a long time
- Bowlby did the interviews himself, so there may be bias
- Rutter: deprivation and privation are different
- Romanian orphan and other studies suggest a sensitive, not critical, period
= Bowlby said that continuous care from a mother or mother substitute is vital. If a child is separated for a long time in the first two and a half years, without other care, the damage is serious and lasting: low intelligence and affectionless psychopathy. In his study of 44 young thieves, 14 were affectionless psychopaths, and 12 of these had been separated from their mothers for a long time early in life.
~ The evidence is weak in one way: Bowlby himself interviewed the families and judged who was an affectionless psychopath. He knew what he hoped to find, so there may be researcher bias. Rutter also pointed out that Bowlby mixed up two ideas. Deprivation is losing an attachment; privation is never forming one, and the serious harm may come from privation. The idea of a critical period may also be too strong. Koluchová described twins who had been locked away until the age of seven but recovered with loving care. This suggests a sensitive period instead. The theory has had good effects, though. Hospitals changed their rules so that parents could stay with their children, which has made life better for many families. It is important, but it overstates how permanent the damage is.
@ Phobias
A: Discuss the behavioural approach to explaining phobias.
+ Two-process model: classical conditioning starts the phobia, operant conditioning keeps it
+ Little Albert linked a white rat with a loud noise; avoidance is negative reinforcement
- Leads to successful treatments
- Not all phobias follow a bad experience
- Ignores thinking and evolution
= Mowrer's two-process model says that phobias are learned by classical conditioning. A neutral stimulus is linked with something that causes fear. Watson and Rayner made Little Albert afraid of a white rat by making a loud noise when he saw it. The fear then spread to similar objects. The phobia is kept by operant conditioning. When a person avoids the object, their fear falls. This is negative reinforcement, so they go on avoiding it.
~ A strength is that the model has led to useful treatments. If avoidance keeps the phobia, then stopping avoidance should cure it. Exposure therapies, such as systematic desensitisation and flooding, do this and work well. However, not everyone with a phobia can remember a bad experience, and many people have a bad experience with no phobia after it. For example, some people fear snakes but have never met one. Seligman's idea of preparedness explains this better: evolution may have made us quick to fear things that were dangerous in the past. The model also leaves out thinking. People with phobias often have irrational beliefs, such as "this spider will kill me". A cognitive approach may therefore add an important part. The model explains some phobias well but not all of them.
@ Treating phobias
A: Discuss flooding as a treatment for phobias.
+ Direct, full exposure with no escape, so fear reaches a peak and then falls (extinction)
+ Informed consent is needed
- Quick and cheap: often one long session
- Very stressful, so many people stop
- Less useful for social phobias
= Flooding puts a person in full contact with the thing they fear, straight away and for a long time, often two or three hours. They can't avoid it, so they learn that it is harmless. Anxiety can't stay at its highest level, so it falls. The link between the object and fear is broken, which is called extinction. As it is so unpleasant, the person must give fully informed consent first.
~ A strength is cost. Flooding can work in one to three sessions, while systematic desensitisation may take ten, so health services can treat more people. Studies suggest that it works at least as well as other treatments for simple phobias. However, it is very stressful. Schumacher et al. found that patients and therapists rated it as much more stressful than systematic desensitisation. More people leave before the end, and if they leave while their fear is high, the phobia may get stronger. It is also not suitable for everyone, such as children or people with a heart condition. It may be less useful for social phobias, which involve thoughts about what others think; cognitive therapies deal with these better. Flooding is a good choice for a healthy adult with a simple phobia who accepts the stress, but desensitisation suits more people.
@ OCD
A: Discuss the biological approach to explaining OCD.
+ Genes such as COMT and SERT; OCD is polygenic
+ Low serotonin and problems in the frontal lobes and parahippocampal gyrus
- Twin studies: 68% of MZ and 31% of DZ twins
- Environment matters: trauma raises the risk
- Cause or effect of low serotonin is unclear
= The biological approach says that OCD comes from genes and the brain. Several genes may raise the risk, so OCD is polygenic. One is the SERT gene, which affects the transport of serotonin. The neural explanation says that low serotonin affects mood and thinking. Problems in the frontal lobes, which are used for decisions, may explain why people with OCD can't stop their thoughts.
~ Twin studies support a genetic part. Nestadt et al. reviewed studies and found that 68% of identical twins shared OCD, compared with 31% of non-identical twins. As the first figure is higher, genes are likely to matter. But it is not 100%, so the environment must play a part too. Cromer et al. found that over half of their OCD patients had had a traumatic event, and those with more than one trauma had more severe OCD. The diathesis-stress model, which joins both, may be a better explanation. Drugs that raise serotonin reduce the symptoms, which supports the neural explanation. However, this does not show that low serotonin was the cause: a headache pill works, but headaches are not caused by a lack of pills. Many people with OCD also have depression, which may be the reason for the low serotonin.
@ Treating OCD
A: Discuss drug therapy as a treatment for OCD.
+ SSRIs block the reabsorption of serotonin, so more stays in the synapse
+ Other choices: tricyclics, SNRIs; often used with CBT
- Soomro: SSRIs better than a placebo in 17 studies
- Cheap and easy to use
- Side effects, and symptoms may come back
= Drug therapy aims to correct levels of neurotransmitters. SSRIs are the usual choice. They stop serotonin from being taken back into the presynaptic neuron, so more of it stays in the synapse and goes on activating the next neuron. It takes three to four months of daily use to have much effect. If SSRIs do not help, a different drug, such as a tricyclic, may be tried.
~ There is good evidence that they work. Soomro et al. reviewed 17 studies and found that SSRIs reduced symptoms more than a placebo did. About 70% of people taking them get some relief. Drugs are also cheap and easy to use. A person can take a tablet at home and does not need the time and effort of therapy, so they suit health services with long waiting lists. However, drugs have side effects, such as stomach upset, blurred vision and loss of sex drive. Some people then stop taking them, so they are less effective. They also treat the symptoms and not the cause, so OCD may return when the drug is stopped. Skapinakis et al. found that cognitive and behavioural therapies were more effective. Drugs are a useful first step, and may work best together with CBT.
@ Learning approaches
A: Discuss social learning theory.
+ People learn by watching models; vicarious reinforcement; identification
+ Mediational processes: attention, retention, reproduction, motivation
- Bandura's Bobo doll studies support it
- Lab evidence and possible demand characteristics
- Less determinist than behaviourism, but leaves out biology
= Bandura said that we learn by watching others, not only from our own rewards. We are more likely to copy a model we identify with and who is rewarded, which is vicarious reinforcement. Four mental processes come between seeing and doing: attention, retention, reproduction and motivation. In the Bobo doll study, children who had watched an adult hit the doll copied the aggression far more than those who had not.
~ A strength is that the theory includes thinking. Behaviourism could not explain why we do not copy everything we see, but mediational processes can. It also explains differences between cultures, because children copy the models around them. However, much of the evidence comes from lab studies. The Bobo doll is made to be hit, so the children may have thought that this was what they were supposed to do. We may have learned little about real aggression. The theory also gives too little weight to biology. Boys were often more aggressive than girls, which may be linked to testosterone as well as to models. On the other hand, Bandura's idea of reciprocal determinism says that we also shape our environment, which leaves room for free will. It is a more complete theory than behaviourism, but not a complete one.
@ Psychodynamic approach
A: Discuss the psychodynamic approach in psychology.
+ The unconscious, and the id, ego and superego
+ Psychosexual stages and defence mechanisms
- Great influence: the first talking cure
- Based on case studies such as Little Hans
- Hard to test, so not scientific
= Freud said that much of our behaviour is driven by the unconscious mind. Personality has three parts: the id wants pleasure now, the superego is our sense of right and wrong, and the ego balances them. It uses defence mechanisms, such as repression and denial, to protect us from anxiety. Problems in childhood, during the psychosexual stages, can lead to fixations in adult life.
~ A strength is its influence. Freud drew attention to childhood and created psychoanalysis, the first treatment for mental illness by talking. Many modern therapies grew from this. However, the theory was built on a few case studies, such as Little Hans. Freud's interpretations were subjective, and another person might read the same facts in a different way. We can't be sure that ideas from a few people in Vienna apply to all. Popper argued that the approach is not a science, because it can't be falsified: if a man says he does not hate his father, a Freudian can say that he is in denial. It is also strongly determinist. Freud said that even a slip of the tongue has an unconscious cause, which leaves no room for free will. The approach is important in history, but its evidence is weak.
@ Humanistic psychology
A: Discuss the humanistic approach in psychology.
+ Free will, Maslow's hierarchy and self-actualisation
+ Rogers: the self, congruence and conditions of worth
- Not reductionist: the whole person
- Few ideas can be tested
- Culture bias towards individualist cultures
= Humanistic psychologists say that people have free will and want to grow. Maslow placed needs in a hierarchy, from food and safety up to self-actualisation, which means reaching your full potential. Rogers said that we need congruence, a close match between the self we are and the self we would like to be. Conditions of worth from parents can prevent this, so therapists should give unconditional positive regard.
~ A strength is that the approach looks at the whole person. Behaviourists break behaviour into stimulus and response, but humanists study experience in context, which may be more valid for real life. Its therapy has helped many people and has improved counselling. However, ideas such as self-actualisation are vague and hard to measure, so there is little experimental evidence. This makes it one of the least scientific approaches. There may also be a culture bias. Growth of the individual is valued in countries such as the USA. In collectivist cultures, the needs of the group may come first, so the approach may not apply there. Some critics also say that its view of people is too positive, as it leaves out aggression and harm. It is useful for therapy, but weak as a science.
@ Biological approach
A: Discuss the biological approach in psychology.
+ Genes, the nervous system and neurochemistry explain behaviour; evolution
+ Genotype and phenotype; twin studies compare MZ and DZ twins
- Scientific methods such as scans
- Useful drug treatments
- Determinist, and twin studies can't fully separate genes and environment
= The biological approach says that behaviour comes from the body: genes, brain structure and chemicals such as serotonin. The genotype is a person's set of genes; the phenotype is how these show themselves with the environment. Behaviours that helped our ancestors to survive were passed on through natural selection. Twin studies compare identical and non-identical twins to see how far a behaviour is inherited.
~ A strength is its scientific methods. Brain scans and drug trials give objective data that others can check, so its findings are reliable. It has also led to real benefits. Drugs such as SSRIs help many people with depression to live normally, although they do not work for everyone. However, the approach is determinist. If behaviour is caused by genes, it is hard to hold criminals responsible, which is a problem for the law. It also simplifies complex behaviour to genes and chemicals. Twin studies have a problem too. Identical twins look alike and are often treated alike, so a higher concordance rate may be partly due to a more similar environment. The approach explains a lot, but an interactionist view that includes experience is probably better.
@ Localisation of function
A: Discuss localisation of function in the brain.
+ Motor, somatosensory, visual and auditory areas; Broca's and Wernicke's areas
+ Damage to one area affects one ability
- Scans support it (Petersen)
- Lashley: learning is spread over the cortex
- Plasticity shows that other areas can take over
= Localisation means that certain parts of the brain have certain jobs. The motor area at the back of the frontal lobe controls movement, and the visual area is in the occipital lobe. In most people, language is in the left hemisphere. Broca's area is used for producing speech, and damage causes slow, broken speech. Wernicke's area is used for understanding language.
~ Brain scans support this. Petersen et al. found that Wernicke's area was active when people listened and Broca's area when they read aloud. Case studies agree: Phineas Gage's personality changed after damage to his frontal lobe. However, higher functions may not be so localised. Lashley removed parts of the cortex of rats that had learned a maze. No single area was more important than others, so learning seems to use the whole cortex. Humans may differ from rats, but it suggests that the theory is too simple. Plasticity is another challenge. After a stroke, some people regain lost abilities because other areas take over. This would not be possible if every function were fixed in one place. Simple functions, such as movement, seem to be localised, while complex ones, such as learning, are spread more widely.
@ Hemispheric lateralisation
A: Discuss split-brain research.
+ Sperry: patients with a cut corpus callosum; right visual field goes to the left hemisphere, so they can name it
+ Left visual field: can't name it, but can pick it with the left hand
- Controlled procedure
- Few patients, all with epilepsy
- Differences between hemispheres may be overstated
= Sperry studied people whose corpus callosum had been cut to treat severe epilepsy, so the two hemispheres could not share information. When a word was shown to the right visual field, it went to the left hemisphere and the person could say it. When it was shown to the left visual field, they said they saw nothing, but could choose the object with their left hand. This showed that language is mainly in the left hemisphere.
~ A strength is the control. The image was shown for a very short time, so it reached only one hemisphere, and the same method was used with each person. This gives good internal validity. However, there were only about 11 patients, and all had a history of epilepsy. Their brains may have changed because of it, so we should be careful about applying the results to other people. The control group had no epilepsy, so it was not a perfect comparison. The findings have also been overstated in popular books, which say that people are "left-brained" or "right-brained". In a normal brain the two sides work together all the time, and one side can sometimes take over tasks from the other. The research was still very important for our understanding of how the brain is organised.
@ Ways of studying the brain
A: Discuss fMRI and EEG as ways of studying the brain.
+ fMRI: blood flow shows active areas; EEG: electrodes on the scalp record overall electrical activity
+ fMRI has good spatial, EEG good temporal resolution
- fMRI is costly, with a delay of about 5 seconds
- EEG can't show exactly where activity starts
- Both are non-invasive, but show only correlation
= fMRI measures changes in blood oxygen. An active area uses more oxygen, so more blood flows to it, and the scan shows this as a 3D picture. EEG uses electrodes on the scalp to record the electrical activity of many thousands of neurons. It shows patterns, or brainwaves, which are useful in the study of sleep and epilepsy.
~ A strength of fMRI is its spatial resolution: it can show activity to within 1 or 2 mm, so researchers can see which area is used in a task. It also needs no radiation. However, it is expensive and the person must stay very still. Its temporal resolution is poor, because there is a delay of about five seconds between the activity and the picture. EEG is the opposite. It can detect activity in about a millisecond, and it is much cheaper, but it can't show exactly where the activity comes from, because signals from many areas are mixed. Both are safe and non-invasive. Neither proves that an area causes a behaviour; it may only be active at the same time. The best choice depends on the question: fMRI for "where", EEG for "when".
@ Biological rhythms
A: Discuss research into circadian rhythms.
+ A cycle of about 24 hours, such as sleep and body temperature
+ Siffre in a cave: his rhythm went to about 25 hours; light resets it
- Useful for shift work and the timing of medicine
- Case studies and small samples
- Artificial light was not controlled
= Circadian rhythms last about 24 hours. The sleep-wake cycle is controlled by an internal clock, the suprachiasmatic nucleus, and is reset by light. Siffre lived in a cave for about two months with no natural light. His sleep-wake cycle stayed regular but was closer to 25 hours. This shows that there is an internal rhythm, and that light usually keeps it at 24 hours.
~ The research has practical value. It shows why night workers make more mistakes at about 6 am, so employers can plan shifts better. It has also helped doctors to choose the best time for medicine, such as aspirin at night to prevent heart attacks in the morning. However, the evidence often comes from case studies or very small groups. Siffre was one person, and he found that his own clock slowed as he got older, so the results may not apply to everyone. Control was also poor. He used a lamp when he was awake, which may have reset his clock, in the same way as daylight. People also differ: some have naturally early or late cycles. The research shows clearly that an internal clock exists, but not its exact length for every person.
@ Issues and debates
A: Discuss gender bias in psychological research.
+ Alpha bias exaggerates differences; beta bias ignores them; androcentrism takes men as the norm
+ Freud (alpha), Asch and Milgram-style male samples (beta)
- It can harm women, for example by making normal behaviour look like illness
- Bias in publishing
- Feminist researchers have led to better methods
= Gender bias is when research does not represent men and women fairly. Alpha bias exaggerates the differences: Freud said that girls develop a weaker conscience than boys. Beta bias ignores differences: early research into fight or flight used mostly male animals and assumed that females were the same. Both can lead to androcentrism, in which male behaviour is seen as normal and female behaviour as odd.
~ This matters because it can do real harm. If women's emotions around their monthly cycle are treated as an illness, while men's anger is seen as a normal response, women may be treated unfairly at work. Bias also makes findings less valid: Taylor et al. later suggested that females often "tend and befriend" under stress, which the male-based research had missed. There may be bias in publishing as well, as studies that find a difference are more likely to be printed than those that find none. However, awareness has improved. Feminist psychologists suggest studying women in real settings and using women's own accounts. Being open about bias, known as reflexivity, also helps. Gender bias has been serious, but psychology now has better ways to avoid it.
@ Schizophrenia
A: Discuss the use of drug therapy to treat schizophrenia.
+ Typical drugs (chlorpromazine) block dopamine receptors, so positive symptoms fall
+ Atypical drugs (clozapine) also act on serotonin and may help negative symptoms
- Evidence: better than a placebo (Thornley)
- Serious side effects
- May calm people without treating the cause
= Antipsychotics are the most common treatment. Typical ones, such as chlorpromazine, block dopamine receptors in the brain, so symptoms such as hallucinations are reduced. Atypical ones, such as clozapine, bind to dopamine and serotonin receptors. They may also improve mood and thinking, and are used when other drugs have failed.
~ There is good evidence. Thornley et al. reviewed 13 trials with over 1,000 people and found that chlorpromazine gave better functioning and fewer symptoms than a placebo. Drugs are also cheaper than long therapy and let many people live at home. However, side effects can be severe. Typical drugs can cause tardive dyskinesia, which is uncontrolled movements of the face. Clozapine can cause a dangerous blood problem, so patients need regular tests. Some people stop taking their drugs because of this, and symptoms return. Critics also say that the drugs may only make people calm, and that this looks like an improvement. In addition, they are based on the dopamine hypothesis, which is not the full explanation. Drugs are often needed first, but combining them with CBT or family therapy is likely to give better results.
@ Aggression
A: Discuss the role of neural and hormonal mechanisms in aggression.
+ The amygdala (limbic system), low serotonin and high testosterone
+ Serotonin helps the frontal area to control impulses
- Drug studies support serotonin
- Testosterone evidence is mixed (cortisol matters too)
- Reductionist: leaves out learning
= Aggression has been linked to the limbic system, mainly the amygdala, which responds to threat. Serotonin normally helps the frontal area to control impulses, so a low level may lead to more aggression. Testosterone is a male hormone that is linked to dominance. Men are usually more violent than women, and most of all at the ages when testosterone is highest.
~ Drug studies support the role of serotonin. Berman et al. found that people given a drug that raises serotonin gave fewer and weaker electric shocks in a lab game than those given a placebo, though only among people with a history of aggression. This allows us to talk about cause, not only correlation. The evidence for testosterone is mixed. Many animal studies support it, but results in humans vary. Carré and Mehta suggested a dual-hormone hypothesis: testosterone leads to aggression only when cortisol is low. This shows that a single-hormone explanation is too simple. The approach is also reductionist. It leaves out learning, such as copying aggressive models, and the situation. Biological factors may create a tendency, but the environment often decides whether a person acts on it.
@ Forensic psychology
A: Discuss behaviour modification in custody.
+ Token economy: tokens for good behaviour are exchanged for rewards; operant conditioning
+ Target behaviours are set, and all staff must be consistent
- Easy and cheap, with some support (Hobbs and Holt)
- Behaviour may return after release
- Ethical issues: basic rights as rewards
= Behaviour modification is based on operant conditioning. In a token economy, prisoners get tokens when they show a target behaviour, such as avoiding a fight. Tokens are secondary reinforcers: they have value because they can be exchanged for something wanted, such as a phone call. Tokens can be lost for bad behaviour. Staff must all follow the same rules.
~ A strength is that it is simple. It needs no expert therapist, so it is cheap and can be used in any prison. Hobbs and Holt found that groups of young offenders with a token system showed more positive behaviour than a group without one. However, it depends on staff. If they are not consistent or have no training, the benefit is lost. It may also be only a short-term answer. Outside prison nobody gives tokens for good behaviour, and crime itself can bring rewards, so the change may not last. Critics say that prisoners learn to act well for the reward and do not think about their crimes. Anger management asks them to understand their thoughts, so it may lead to deeper change. There are ethical concerns too, if things such as exercise are used as rewards. It helps to run a prison, but it is a weak way to stop reoffending.
@ Addiction
A: Discuss learning theory as an explanation of nicotine addiction.
+ Operant conditioning: pleasure is positive reinforcement; relief from withdrawal is negative reinforcement
+ Cue reactivity: lighters and coffee become linked with nicotine (classical conditioning)
- Animal and cue studies support it
- Useful for treatment, such as aversion therapy
- Many people try smoking and do not become addicted
= Smoking is rewarding because nicotine leads to a release of dopamine, which gives a feeling of pleasure. This is positive reinforcement. Stopping causes withdrawal symptoms, such as anxiety, and smoking removes them. This is negative reinforcement and keeps the habit going. Things that go with smoking, such as a lighter or a cup of coffee, become secondary reinforcers and cause cravings. This is called cue reactivity.
~ There is evidence for this. Levin et al. found that rats chose to lick a water spout that gave them nicotine more and more often, which supports positive reinforcement. Carter and Tiffany's review of many studies found that smokers reported strong cravings and showed raised heart rates when they saw cues linked to smoking. The theory has helped treatment too: aversion therapy links smoking with an unpleasant feeling. However, it can't explain everything. Many people try smoking, but only some become dependent. If reinforcement were enough, nearly all would. Genes may explain part of this difference. The theory also gives little weight to thinking, such as the belief that smoking reduces stress. Learning theory explains well why people keep smoking, but it needs biological and cognitive factors to explain who becomes addicted.
@ Relationships
A: Discuss social exchange theory as an explanation of romantic relationships.
+ People try to have more rewards than costs
+ Comparison level and comparison level for alternatives; four stages
- Support from studies of commitment
- Do people really count costs before they are unhappy?
- Equity may matter more, and it suits individualist cultures
= Thibaut and Kelley said that partners try to get the most reward for the least cost. Rewards include company and support; costs include time and stress. We judge a relationship against our comparison level, which comes from past relationships and what we see around us. We also look at the comparison level for alternatives: would we be happier with someone else or alone?
~ Some research supports the theory. Kurdek questioned couples and found that the most committed partners saw the most rewards and fewest costs, and found alternatives less attractive. However, cause and effect may be the wrong way round. Argyle argued that we do not count costs and rewards until we are already unhappy. The theory also leaves out equity. Many people care more about fairness than about getting the most, and Walster's equity theory explains this better. Ideas such as reward and cost are hard to define, because what is a reward for one person may be a cost for another, so the theory is hard to test. It may also suit cultures where people choose partners freely, and not those where families arrange marriages. It explains some decisions to leave, but love is more than an exchange.
@ Stress
A: Discuss the role of hardiness in dealing with stress.
+ Kobasa: commitment, challenge and control
+ Hardy people see problems as chances to grow, and have less illness
- Support from managers and soldiers
- Self-report data
- Control may be the main part
= Kobasa studied managers who all had high stress and asked why only some of them became ill. She found that those who stayed healthy had a hardy personality with three parts. Commitment means being fully involved in life. Challenge means seeing change as a chance to learn. Control means believing that you can affect what happens. These make a person less likely to see an event as a threat.
~ There is research support. Maddi et al. studied a company during a very stressful time. About two thirds of staff had health problems, but the rest did well and scored higher on hardiness. The idea is also useful: training in hardiness has helped students and soldiers to manage stress. However, much of the evidence comes from questionnaires, and people may want to look strong, so answers may not be true. Studies are also often correlations, so good health may lead to feeling in control, and not the other way round. The three parts overlap, too. Some researchers say that control is the most important and that the others add little, so the idea of hardiness may not be needed. Early research was done mostly with male managers, so it may not apply to women. Hardiness seems to help, but how it works is not clear.
@ Eating behaviour
A: Discuss the restraint theory and disinhibition as explanations for the failure of dieting.
+ Restraint: strict limits make people think about food more, so they eat more
+ Disinhibition: one small break of the diet leads to overeating ("what the hell" effect)
- Support: Wardle and Beales; Herman and Mack
- Not all restraint fails
- Lab studies of small samples
= Herman and Polivy said that dieting can cause overeating. Restrained eaters set strict rules about what they may eat and stop listening to feelings of hunger. When something breaks the rule, such as one biscuit, they lose control. This is disinhibition: they think the diet is already ruined, so they go on eating. In the end they may weigh more than before.
~ Research supports this. Wardle and Beales put obese women into diet, exercise and control groups for seven weeks. The diet group ate more in a later test than the other two groups, which suggests that restraint led to overeating. However, not all diets fail. Many people do lose weight and keep it off. Westenhoefer made a difference between rigid and flexible restraint, and only rigid rules seem to lead to overeating, so the theory is too simple. Much of the evidence comes from short lab studies with women, so it may not show what men do or what happens over years. The theory has a useful message, though: advice should be to eat in a flexible way and to allow small treats. It explains why strict diets often fail, but biology, such as falls in the hormone leptin, also plays a part.
@ Gender
A: Discuss Kohlberg's theory of gender development.
+ Three stages: identity (about 2), stability (about 3-4), constancy (about 6-7)
+ After constancy children look for models of their own gender
- Support: Slaby and Frey
- Children show gender-typed play before constancy
- Interviews with very young children may lack validity
= Kohlberg said that children's understanding of gender grows with age, as their thinking develops. At about two they know if they are a boy or a girl (gender identity). At about three or four they know that this will not change over time (stability). At six or seven they understand that it stays the same even if a person changes their clothes or hair (constancy). Only then do they look for same-gender models to copy.
~ There is some support. Slaby and Frey found that children with a higher level of understanding spent more time watching same-gender adults in a film. This fits the idea that constancy leads children to look for models. However, many children choose gender-typed toys long before six. Bussey and Bandura found that children as young as four felt good about playing with "their own" toys. Gender schema theory explains this better, because it says that children begin to look for information as soon as they know their own gender. There is also a problem with method. Very young children may have ideas that they can't put into words, so interviews may make them seem less able than they are. The order of the stages has been found in many cultures, which supports a role for maturation. The theory explains how understanding grows, but not why gendered behaviour begins so early.
@ Cognition and development
A: Discuss Vygotsky's theory of cognitive development.
+ Learning is social first; the zone of proximal development (ZPD)
+ Scaffolding by a more expert person, with help removed step by step
- Roazzi and Bryant; Conner and Cross support it
- Useful in schools
- Individual differences: social learning is not equal for all
= Vygotsky said that children learn from people who know more. The zone of proximal development is the gap between what a child can do alone and what they can do with help. Adults and older children support them through scaffolding, such as showing or giving hints, and then take the help away bit by bit. Culture gives children the tools for thinking, above all language.
~ Research supports this. Roazzi and Bryant asked young children to estimate the number of sweets in a box. Most who worked alone failed, but most who had help from an older child succeeded. This shows that a ZPD exists. Conner and Cross watched mothers help their children over several years and found that they gave less direct help as the child improved, as the idea of scaffolding predicts. The theory is also useful in class: group work and peer tutoring have been shown to improve progress. However, if learning were mainly social, children in the same class with the same help should learn about the same amount. They do not, so ability and motivation must matter too. Piaget may also be right that some discovery must be made alone. Vygotsky explains how others help, but says little about what the child brings.
`;
  const SETS = { Economics: [ECON, { Edexcel: 12 }, 9], Business: [BUS, { Edexcel: 10 }, 9], Psychology: [PSY, {}, 8] };
  let rows;
  const read = () => (rows ||= Object.entries(SETS).flatMap(([subject, [text]]) => text.split('\n@ ').slice(1).map(s => {
    const [topic, ...lines] = s.trim().split('\n'), all = k => lines.filter(l => l.startsWith(k + ' ')).map(l => l.slice(2).trim()), one = k => lines.find(l => l.startsWith(k))?.slice(k.length).trim() || '';
    return { subject, topic: topic.trim(), aqa: one('A:'), edexcel: one('E:'), draw: one('D:'), points: all('+'), judge: all('-'), model: one('='), more: one('~') };
  })));
  const book = () => (typeof module !== 'undefined' && module.exports ? require('./subjectbook.js') : root.SubjectBook);
  const logic = () => (typeof module !== 'undefined' && module.exports ? require('./logic.js') : root.Logic);
  const made = {}; // built once for each board; callers get copies
  const questions = (board = 'AQA') => (made[board] ||= read().map((q, i) => {
    const [, own, usual] = SETS[q.subject], L = logic(), marks = own[board] || usual, both = !q.edexcel || !!own[board]; // both: the question asks for a judgement
    const about = { subject: q.subject, level: 'alevel', board: own[board] ? board : 'AQA' };
    return { id: 'lb' + i, subject: q.subject, level: 'alevel', topic: q.topic, chapters: [q.topic], stars: both ? 4 : 3, marks, type: 'levels', question: (both && q.edexcel) || q.aqa,
      mark_scheme: [...L.levelLines(L.defaultBands(marks, about), both), ...q.points.map(p => `Indicative content: ${p}`), ...(both ? q.judge.map(p => `Indicative content (evaluation): ${p}`) : [])],
      model_answer: both ? `${q.model}\n\n${q.more}` : q.model, case_study: '', answer_graph: (q.subject === 'Economics' && book().diagram(q.draw || q.topic)) || null, graph: null, source: 'bank' };
  })).map(q => ({ ...q }));
  const api = { questions };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LongBook = api;
})(typeof window !== 'undefined' ? window : globalThis);
