const cases=[
{
 name:'The hot rack',topic:'01   /   Signal check',title:'One rack reads <em>96°F.</em>',deck:'The customer wants more cooling. What would you check before agreeing?',
 time:'02:10',focus:3,trace:'A04 · Reported inlet',line:[73,73,74,73,74,96,95,96,96,95,96],
 clues:[
 ['Rack check','<b>A04 reads 96°F on the dashboard.</b> A technician’s three independent inlet readings at the same time are 73°F, 74°F and 74°F. The return sensor reads 96°F.'],
 ['Point map','<b>Two labels, one source.</b> A04 inlet and A04 return both point to device 41, object AI-8. The approved list assigns the inlet to AI-7 and the return to AI-8.'],
 ['Event log','<b>02:15 · Dashboard import.</b> The jump starts with the new point list. The two adjacent racks stay between 72°F and 75°F. No cooling unit changed state.']
 ],
 q:['What best explains the alarm?','“Should we order another cooling unit?”'],
 answers:[
 ['The whole aisle has run out of cooling.','The dashboard is showing return air as inlet air.','The inlet probe has failed electrically.'],
 ['Validate the point mapping and compare fresh inlet readings before sizing equipment.','Quote a larger unit based on the 96°F alarm.','Promise there is no thermal risk because the neighboring racks look normal.']
 ],key:[1,0],
 why:['The duplicate source and the independent inlet readings point to a mapping error. A disagreement alone would not identify its cause.','A capacity decision needs trustworthy inlet and load data. Reconcile the labels first, then reassess the need.'],
 brief:'A04 reports 96°F, but the three inlet checks are 73–74°F. Both dashboard labels use AI-8. Please verify AI-7 against the point list and compare time-aligned readings before we discuss capacity.',
 customer:'The display appears to be showing exhaust air where we expect intake air. We’ll ask the site team to verify both readings before discussing more equipment.', discovery:'What changes in rack load are you planning, and when?', verify:'Controls team • Confirm separate sources and compare fresh readings against independent checks within site tolerances. Reopen the thermal investigation if inlet readings remain high.',
 lesson:'Two labels can still be one measurement.'
},
{
 name:'The warm aisle',topic:'02   /   Air delivery',title:'Three racks climb <em>together.</em>',deck:'The room average barely moves. The customer asks if the alarms are real.',
 time:'14:30',focus:12,trace:'B05 · Inlet temperature',line:[73,73,74,75,77,79,81,83,85,86,87],
 clues:[
 ['Inlet checks','<b>B04, B05 and B06 read 85°F, 87°F and 86°F.</b> Independent inlet checks agree within 1°F. Row A stays near 73°F.'],
 ['Unit trend','<b>Unit 2 serves B04–B06.</b> Its fan command holds at 90% while speed feedback falls from 89% to 32%. The other unit is steady. Feedback alone cannot identify a failed component.'],
 ['Load data','<b>Power stays steady.</b> The three racks draw 18.0 kW combined at the start and 18.1 kW at the end. Supply air at Unit 2 remains 65°F.']
 ],
 q:['Which lead deserves attention first?','“Do we need to replace the fan?”'],
 answers:[
 ['A sudden increase in compute load.','Three incorrect dashboard labels.','A local air delivery problem near Unit 2.'],
 ['Guarantee a replacement fan will solve it.','Flag the confirmed rise, escalate under site procedures and request airflow and drive checks.','Wait for the room average to rise before reporting it.']
 ],key:[2,1],
 why:['Three independent checks agree. The speed mismatch with steady load makes local air delivery the strongest lead, though it does not prove a motor failure.','The customer needs an accurate impact statement and a prompt escalation. A replacement quote is premature until the site team isolates the fault.'],
 brief:'B04–B06 show a confirmed inlet rise to 85–87°F. Unit 2 speed feedback fell while command stayed high. Escalate per site procedure and have the authorized team verify airflow, speed feedback and drive status.',
 customer:'Three racks are warming up. We’re escalating now. The fan response needs checking before we can say whether a replacement would help.', discovery:'What redundancy is available during the investigation, and who owns the next status update?', verify:'Site operations • Verify airflow and speed independently. Confirm stable inlet trends within site criteria and document the cause of the mismatch before closure.',
 lesson:'A room average can hide a local problem.'
},
{
 name:'The quiet row',topic:'03   /   Data quality',title:'Eight readings <em>stop changing.</em>',deck:'The customer sees green across the row. Can you say all eight racks are cool?',
 time:'21:40',focus:5,trace:'A06 · Last reported inlet',line:[72,73,72,74,73,null,null,null,null,null,null],
 clues:[
 ['Freshness','<b>21:50 · Row A is six minutes behind.</b> All eight points last updated at 21:44. The dashboard retains their previous values. Row B updated this minute.'],
 ['Connection','<b>Gateway A missed six check-ins.</b> Row A shares that path. Gateway B is responding. There is no evidence yet identifying the failed component.'],
 ['Site sample','<b>One reading is current.</b> A technician measured 74°F at A06 at 21:50. The other seven racks have no independent readings for this interval.']
 ],
 q:['What do you know about Row A?','“Can we call the whole row healthy?”'],
 answers:[
 ['Monitoring is stale on a shared path. Current conditions across the row are unknown.','The cooling system has failed across all eight racks.','The stable display proves the entire row is normal.'],
 ['Yes. One current measurement validates the entire row.','Yes. The last reported temperatures were below 80°F.','Report the data gap, request independent checks and verify fresh timestamps after recovery.']
 ],key:[0,2],
 why:['The last timestamps and missed gateway check-ins point to a shared telemetry gap. The data cannot establish a cooling failure or a healthy row.','One independent reading covers only one location. Explain what remains unknown and how the team will confirm recovery.'],
 brief:'Row A stopped reporting at 21:44. A06 was independently checked at 74°F at 21:50. Current conditions at seven racks remain unconfirmed. Request local checks, investigate the shared data path and confirm updates resume at all eight points.',
 customer:'We have one current reading and seven unknowns. The site team needs to verify those racks while we trace the missing updates.', discovery:'Which monitoring gaps affect your operations most, and how soon must missing data be flagged?', verify:'Monitoring team • Verify all eight timestamps advance across consecutive polling intervals. Compare fresh values with field checks and confirm stale-data alerts work.',
 lesson:'A timestamp is part of the reading.'
}];
function readings(index,t){
 const values=[73,74,73,73,74,72,73,74,72,74,73,73,73,74,72,73];
 const c=cases[index];values[c.focus]=c.line[t];
 if(index===1){values[11]=Math.max(73,c.line[t]-2);values[13]=Math.max(74,c.line[t]-1)}
 if(index===2 && t>4)values.fill(null,0,8);
 return values;
}
