// ---------- Unit data ----------
// Launcher cell totals, missile ranges and readiness rates marked "real" were looked up; the split of missile
// types in each load-out, hit chances and unit costs are game estimates.
const VERSION='0.1.5';
const L0=49.3,B1=28.9,KX=100,KY=110.8,MW=1100,MH=664.8;
const LL=(lon,lat)=>({x:(lon-L0)*KX,y:(B1-lat)*KY});

// len in metres. sm = long-range SAM, es = short-range SAM, ram = Rolling Airframe / SeaRAM, tl = Tomahawk, gun = main gun rounds
const CLS={
 cvn:{n:'Aircraft carrier',c:'Nimitz class',len:333,kn:30,hp:320,sm:0,es:16,ram:42,gun:0,tl:0,ciws:3,big:1},
 lha:{n:'Amphibious assault ship',c:'America class',len:257,kn:22,hp:240,sm:0,es:16,ram:42,gun:0,tl:0,ciws:2,big:1},
 cg:{n:'Cruiser',c:'Ticonderoga class, 122 cells',len:173,kn:32,hp:130,sm:82,es:32,ram:0,gun:600,tl:32,ciws:2,cells:122},
 ddg:{n:'Destroyer',c:'Arleigh Burke Flight IIA, 96 cells',len:155,kn:31,hp:120,sm:60,es:32,ram:0,gun:600,tl:28,ciws:1,cells:96},
 lcs:{n:'Littoral combat ship',c:'Independence class, mine hunter',len:128,kn:38,hp:70,sm:0,es:0,ram:11,gun:400,tl:0,ciws:0,mine:14},
 wpc:{n:'Boarding cutter',c:'Sentinel class',len:47,kn:28,hp:30,sm:0,es:0,ram:0,gun:300,tl:0,ciws:0,board:1},
 t45:{n:'Destroyer',c:'Type 45, 48 cells',len:152,kn:30,hp:115,sm:48,es:0,ram:0,gun:500,tl:0,ciws:2,cells:48},
 fremm:{n:'Frigate',c:'FREMM DA, 32 cells',len:142,kn:27,hp:105,sm:32,es:0,ram:0,gun:500,tl:0,ciws:1,cells:32},
 saar:{n:'Corvette',c:"Sa'ar 6 class",len:90,kn:26,hp:65,sm:16,es:40,ram:0,gun:400,tl:0,ciws:0},
 bay:{n:'Corvette',c:'Baynunah class',len:72,kn:32,hp:50,sm:0,es:8,ram:21,gun:400,tl:0,ciws:0},
 sand:{n:'Minehunter',c:'Sandown class',len:53,kn:13,hp:35,sm:0,es:0,ram:0,gun:200,tl:0,ciws:0,mine:12},
 vlcc:{n:'Supertanker',c:'VLCC',len:333,kn:14,hp:130,bbl:2},
 suez:{n:'Tanker',c:'Suezmax',len:274,kn:14,hp:100,bbl:1},
 afra:{n:'Tanker',c:'Aframax',len:245,kn:14,hp:85,bbl:.7},
 dhow:{n:'Fishing dhow',c:'Local boat',len:22,kn:8,hp:6,small:1},
 spy:{n:'Spy boat',c:'Disguised as a dhow',len:24,kn:8,hp:8,small:1},
 layer:{n:'Minelayer',c:'Disguised as a dhow',len:24,kn:11,hp:8,small:1},
 // arm = hostile fighting ship, am = missiles or torpedoes carried, mr = missile range km, gr = gun range km
 boat:{n:'Fast attack boat',c:'Machine guns and rockets',len:17,kn:46,hp:5,small:1,arm:1,gr:2.5},
 mboat:{n:'Missile boat',c:'Two short-range anti-ship missiles',len:17,kn:45,hp:8,small:1,arm:1,gr:2.5,w:'ascm',am:2,mr:30},
 tboat:{n:'Torpedo boat',c:'Two torpedoes',len:17,kn:45,hp:8,small:1,arm:1,gr:2.5,w:'torp',am:2,mr:7},
 corv:{n:'Missile corvette',c:'Shahid Soleimani class, six anti-ship missiles',len:65,kn:32,hp:60,small:1,arm:1,gr:9,w:'ascm',am:6,mr:90},
 sub:{n:'Midget submarine',c:'Ghadir class, two torpedoes',len:29,kn:9,hp:16,small:1,arm:1,gr:0,w:'torp',am:2,mr:8,sub:1}
};
// spd km/h, end = endurance in minutes, rate = share of aircraft ready to fly, fl = aircraft per launch
const AIR={
 f18:{n:'F/A-18E Super Hornet',s:'Fighter / strike',spd:900,end:260,rate:.59,fl:2,aam:6,bomb:4,see:80,idr:20,sig:1,len:18},
 f35:{n:'F-35 Lightning II',s:'Stealth strike',spd:900,end:220,rate:.44,fl:2,aam:4,bomb:2,see:120,idr:35,sig:.22,len:16,rec:24},
 f22:{n:'F-22 Raptor',s:'Stealth fighter',spd:950,end:220,rate:.32,fl:2,aam:8,bomb:2,see:120,idr:35,sig:.2,len:19,rec:15},
 f16:{n:'F-16C Falcon',s:'Fighter / strike',spd:900,end:230,rate:.55,fl:2,aam:6,bomb:2,see:70,idr:18,sig:1,len:15},
 ea18:{n:'EA-18G Growler',s:'Jams radar, finds SAMs',spd:900,end:260,rate:.55,fl:1,aam:2,bomb:0,see:120,idr:55,sig:.5,len:18,jam:120,rec:14},
 e2:{n:'E-2D Hawkeye',s:'Radar plane',spd:550,end:360,rate:.6,fl:1,see:350,idr:110,sig:1.2,len:18,aew:250},
 e3:{n:'E-3 AWACS',s:'Radar plane',spd:750,end:600,rate:.5,fl:1,see:400,idr:130,sig:1.4,len:46,aew:300},
 mq9:{n:'MQ-9 Reaper',s:'Scout drone, armed',spd:370,end:1200,rate:.8,fl:1,hf:4,see:70,idr:35,sig:1.6,len:11,rec:32,uav:1},
 mq4:{n:'MQ-4C Triton',s:'Long-range scout drone',spd:570,end:1440,rate:.6,fl:1,see:200,idr:60,sig:1.4,len:15,rec:40,uav:1},
 rq4:{n:'RQ-4 Global Hawk',s:'Long-range scout drone',spd:570,end:1800,rate:.6,fl:1,see:180,idr:55,sig:1.4,len:15,rec:46,uav:1},
 mh60:{n:'MH-60 Seahawk',s:'Mine spotting, boats',spd:250,end:200,rate:.65,fl:1,hf:4,see:45,idr:16,sig:1,len:20,mine:9,helo:1},
 ah1:{n:'AH-1Z Viper',s:'Gunship, boats',spd:270,end:170,rate:.65,fl:2,hf:8,see:35,idr:14,sig:1,len:18,helo:1},
 ah64:{n:'AH-64 Apache',s:'Gunship, boats',spd:270,end:170,rate:.65,fl:2,hf:8,see:35,idr:14,sig:1,len:18,helo:1},
 b1:{n:'B-1B Lancer',s:'Heavy bomber, 24 large bombs',spd:930,end:900,rate:1,fl:1,bomb:24,see:80,idr:20,sig:1.2,len:45,heavy:1,dm:40},
 b2:{n:'B-2 Spirit',s:'Stealth bomber, breaks bunkers',spd:900,end:900,rate:1,fl:1,bomb:16,see:80,idr:20,sig:.08,len:52,heavy:1,dm:75},
 raid:{n:'Special ops helicopters',s:'Assault team',spd:270,end:330,rate:1,fl:2,see:30,idr:10,sig:.5,len:20,helo:1},
 raf:{n:'Rafale',s:'Allied strike',spd:900,end:230,rate:.6,fl:2,aam:4,bomb:3,see:80,idr:22,sig:.8,len:15}
};
// Threats. spd in km/min
const THR={
 ascm:{n:'Anti-ship missile',spd:15,dmg:44,cost:.6},
 drone:{n:'One-way attack drone',spd:3.1,dmg:13,cost:.035},
 bm:{n:'Ballistic missile',spd:75,dmg:62,cost:1.5},
 torp:{n:'Torpedo',spd:1.4,dmg:58,cost:.8}
};
// Friendly weapons. r km, v km/min, cost $M, pk by threat
const WPN={
 sm:{n:'SM-2 / SM-6',r:150,v:62,cost:2.6,pk:{ascm:.7,drone:.86,bm:.5,ac:.8}},
 es:{n:'ESSM',r:45,v:50,cost:1.6,pk:{ascm:.65,drone:.8,bm:.12,ac:.7}},
 ram:{n:'RAM / SeaRAM',r:10,v:40,cost:1,pk:{ascm:.65,drone:.7,bm:0,ac:.6}},
 gun:{n:'Main gun',r:13,v:48,cost:.01,pk:{ascm:.06,drone:.26,bm:0,ac:.2}},
 aam:{n:'AMRAAM',r:60,v:65,cost:1.1,pk:{ascm:.5,drone:.85,bm:0,ac:.8}},
 pac:{n:'Patriot',r:45,v:75,cost:4,pk:{ascm:.75,drone:.85,bm:.72,ac:.8}},
 th:{n:'THAAD',r:200,v:160,cost:13,pk:{ascm:0,drone:0,bm:.82,ac:0}},
 nas:{n:'NASAMS',r:28,v:50,cost:1.1,pk:{ascm:.65,drone:.82,bm:0,ac:.7}},
 cr:{n:'C-RAM',r:4,v:60,cost:.02,pk:{ascm:.3,drone:.55,bm:.03,ac:.3}},
 tl:{n:'Tomahawk',r:1300,v:14.7,cost:2},
 bomb:{n:'Guided bomb',r:26,v:14,cost:.04},
 mk:{n:'Mk 54 torpedo',r:12,v:1.4,cost:1.4},
 hf:{n:'Hellfire',r:9,v:24,cost:.15}
};
const SITE={
 coast:{n:'Coastal missile battery',hp:120,r:120},
 truck:{n:'Mobile missile launcher',hp:35,r:200},
 drone:{n:'Mobile drone launcher',hp:80,r:900},
 bm:{n:'Mobile ballistic launcher',hp:45,r:700},
 sam:{n:'Air defence battery',hp:70,r:75},
 radar:{n:'Early warning radar',hp:45},
 fact:{n:'Weapons factory',hp:260},
 supp:{n:'Support site',hp:110},
 gov:{n:'Government building',hp:120},
 depot:{n:'Iranian base',hp:500}
};
const NAVY={US:'United States',UK:'United Kingdom',FR:'France',IL:'Israel',UAE:'UAE',KSA:'Saudi Arabia'};
const PLACES=[['IRAN',54.6,28.15,2],['SAUDI ARABIA',49.95,24.6,2],['UNITED ARAB EMIRATES',54.5,23.75,2],['OMAN',56.75,23.4,2],['QATAR',51.2,25.45,1],['Persian Gulf',52.3,26.55,3],['Strait of Hormuz',56.42,26.72,4],['Gulf of Oman',58.4,24.85,3],
 ['Bandar Abbas',56.28,27.19,0],['Qeshm',55.9,26.8,0],['Abu Musa',55.03,25.87,0],['Greater Tunb',55.3,26.26,0],['Kish',53.98,26.53,0],['Jask',57.77,25.68,0],['Chabahar',60.2,25.35,0],['Bushehr',50.9,28.88,0],['Asaluyeh',52.61,27.48,0],['Lavan',53.3,26.8,0],['Sirri',54.53,25.91,0],
 ['Dubai',55.3,25.2,0],['Abu Dhabi',54.4,24.42,0],['Doha',51.5,25.28,0],['Manama',50.58,26.22,0],['Muscat',58.4,23.58,0],['Khasab',56.24,26.17,0],['Sohar',56.73,24.35,0]];
const TERMINALS=[{n:'Ras Tanura',...LL(50.32,26.66)},{n:'Zirku Island',...LL(53.1,25.02)},{n:'Das Island',...LL(52.98,25.22)},{n:'Ruwais',...LL(52.75,24.32)},{n:'Ras Laffan',...LL(51.78,25.98)}];
const PORTS=[{n:'Jebel Ali',...LL(54.93,25.12)},{n:'Fujairah',...LL(56.5,25.2)},{n:'Bahrain',...LL(50.78,26.3)}];
const LANE_IN=[LL(60.1,24.75),LL(57.4,25.35),LL(56.88,25.95),LL(56.72,26.4),LL(56.42,26.6),LL(56.05,26.5),LL(55.45,26.36),LL(54.75,26.17),LL(54.2,25.98)];
const LANE_OUT=[LL(54.2,25.72),LL(54.8,26.02),LL(55.5,26.13),LL(56.05,26.4),LL(56.42,26.5),LL(56.62,26.35),LL(56.74,25.9),LL(57.25,25.2),LL(60.1,24.45)];
// Real ships of each class. Used for the fleet and for replacements.
const SISTERS={
 cg:['USS Gettysburg','USS Chosin','USS Cape St. George','USS Princeton','USS Robert Smalls'],
 ddg:['USS Spruance','USS Michael Murphy','USS Frank E. Petersen Jr.','USS Pinckney','USS Delbert D. Black','USS John Finn','USS Truxtun','USS Bainbridge','USS Winston S. Churchill','USS Gridley'],
 t45:['HMS Dragon','HMS Duncan','HMS Dauntless','HMS Diamond','HMS Defender','HMS Daring'],
 fremm:['FS Alsace','FS Lorraine'],
 saar:['INS Magen','INS Oz','INS Atzmaut','INS Nitzachon'],
 bay:['Baynunah','Al Hesen','Mezyad','Al Jahili','Al Hili'],
 sand:['Al Jawf','Shaqra','Al Kharj']
};
const OLD_NAMES={'USS Resolve':'USS Abraham Lincoln','USS Peleliu Ridge':'USS Tripoli','USS Saratoga Springs':'USS Gettysburg','USS Halloran':'USS Spruance','USS Whitlock':'USS Michael Murphy','USS Dunmore':'USS Frank E. Petersen Jr.','USS Astoria Bay':'USS Canberra','USS Duluth Harbor':'USS Santa Barbara','USCGC Marlow':'USCGC Charles Moulthrope','USCGC Pickett':'USCGC Robert Goldman','HMS Defiant':'HMS Dragon','FS Vauquelin':'FS Alsace','INS Carmel':'INS Magen','Al Reem':'Baynunah','Al Wajh':'Al Jawf',
 'USS Kearney Point':'USS Pinckney','USS Lockhart':'USS Delbert D. Black','USS Monterey Sound':'USS John Finn','USS Tolliver':'USS Truxtun','USS Ansel':'USS Bainbridge','USS Brannock':'USS Winston S. Churchill'};
// Where each spoken line sits in voice.mp3: [start, length] in seconds
const VOICE={"missile":[0.0,3.119],"barrage":[3.419,3.455],"ballistic":[7.174,1.986],"drones":[9.461,1.289],"unknown":[11.05,2.109],"unkair":[13.459,3.499],"boats":[17.258,1.534],"torpedo":[19.091,2.81],"warship":[22.201,1.626],"sub":[24.127,1.873],"mine":[26.301,1.098],"hit":[27.699,2.639],"thit":[30.638,1.45],"sunk":[32.388,2.884],"base":[35.572,1.94],"hijack":[37.812,3.829],"boarding":[41.942,1.823],"away":[44.064,2.279],"assault":[46.643,1.846],"jackpot":[48.789,2.413],"failed":[51.502,1.528],"ransom":[53.33,3.178],"friendly":[56.808,2.559],"low":[59.667,1.449]};
// People aboard, approximate. Used for the losses screen.
const CREW={cvn:5000,lha:2200,cg:330,ddg:320,lcs:75,wpc:24,t45:190,fremm:145,saar:70,bay:37,sand:34,vlcc:24,suez:23,afra:22,dhow:6};
const ACREW={b1:4,b2:2,f18:1,f35:1,f22:1,f16:1,ea18:2,e2:5,e3:18,mh60:4,ah1:2,ah64:2,raf:1,raid:4};
// Iranian bases at approximate real locations. role: n navy boats, m missiles, d drones, h headquarters. def = own air defences 1 to 3.
// known = on the map from the start; the rest have to be found. town = civilians live close by.
const IRBASES=[
 {n:'Bandar Abbas Naval Base',lo:56.2,la:27.15,role:'n',def:3,known:1,town:1},
 {n:'IRGC Navy Headquarters, Bandar Abbas',lo:56.32,la:27.23,role:'h',def:3,known:1,town:1},
 {n:'Bandar Abbas Air Base',lo:56.42,la:27.27,role:'d',def:3,known:1,town:1},
 {n:'Jask Naval Base',lo:57.8,la:25.72,role:'n',def:2,known:1},
 {n:'Lar Air Base',lo:54.38,la:27.67,role:'d',def:1,known:1,town:1},
 {n:'Abu Musa Island Garrison',lo:55.03,la:25.875,role:'n',def:2,known:1},
 {n:'Asaluyeh Naval Station',lo:52.68,la:27.5,role:'n',def:2,known:1,town:1},
 {n:'Qeshm Tunnel Base',hard:1,lo:55.85,la:26.8,role:'m',def:2},
 {n:'Haji Abad Missile Base',hard:1,lo:55.9,la:28.3,role:'m',def:3},
 {n:'Minab Missile Base',lo:57.2,la:27.1,role:'m',def:2},
 {n:'Sirik Boat Station',lo:57.12,la:26.52,role:'n',def:1},
 {n:'Bandar Lengeh Boat Station',lo:54.9,la:26.62,role:'n',def:1,town:1},
 {n:'Greater Tunb Garrison',lo:55.3,la:26.26,role:'n',def:1},
 {n:'Larak Island Station',lo:56.36,la:26.86,role:'n',def:1},
 {n:'Jam Missile Base',lo:52.4,la:27.85,role:'m',def:2},
 {n:'Bashagard Drone Base',lo:57.9,la:26.5,role:'d',def:1}];
const ROLES={n:'Naval base. Attack boats, minelayers and hijack crews come from here.',m:'Missile base. New missile trucks drive out from here.',d:'Air and drone base. Replacement drone launchers come from here.',h:'Headquarters. While it stands, Iran can organise large barrages.'};
// Civilian and government places. side G = Gulf states, which Iran may attack; side I = Iran, which you cannot target.
const CIVIL=[
 {n:'Dubai International Airport',t:'airport',lo:55.36,la:25.25,side:'G'},{n:'Zayed International Airport',t:'airport',lo:54.65,la:24.44,side:'G'},{n:'Hamad International Airport',t:'airport',lo:51.6,la:25.27,side:'G'},{n:'Bahrain International Airport',t:'airport',lo:50.63,la:26.27,side:'G'},{n:'Muscat International Airport',t:'airport',lo:58.28,la:23.59,side:'G'},
 {n:'Jebel Ali Water Plant',t:'water',lo:55.1,la:25.05,side:'G'},{n:'Fujairah Water Plant',t:'water',lo:56.34,la:25.29,side:'G'},{n:'Jubail Water Plant',t:'water',lo:49.8,la:26.9,side:'G'},
 {n:'Ruwais Refinery',t:'refinery',lo:52.73,la:24.12,side:'G'},{n:'Ras Tanura Refinery',t:'refinery',lo:50.1,la:26.7,side:'G'},{n:'Ras Laffan Gas Plant',t:'refinery',lo:51.53,la:25.9,side:'G'},{n:'Fujairah Oil Storage',t:'refinery',lo:56.33,la:25.18,side:'G'},
 {n:'Ministry of Defence, Abu Dhabi',t:'gov',lo:54.42,la:24.41,side:'G'},{n:'Ministry of Defence, Doha',t:'gov',lo:51.46,la:25.31,side:'G'},{n:'Ministry of Defence, Manama',t:'gov',lo:50.56,la:26.19,side:'G'},{n:'Ministry of Defence, Muscat',t:'gov',lo:58.38,la:23.56,side:'G'},
 {n:'Bandar Abbas Airport',t:'airport',lo:56.37,la:27.21,side:'I'},{n:'Kish Airport',t:'airport',lo:53.98,la:26.53,side:'I'},{n:'Bandar Abbas Refinery',t:'refinery',lo:56.06,la:27.15,side:'I'},{n:'Qeshm Water Plant',t:'water',lo:56.25,la:26.95,side:'I'}];
const CT={airport:'Airport',water:'Drinking water plant',refinery:'Refinery and fuel plant',gov:'Government building'};
// Friendly land-based air defence. w = weapon carried, n = interceptors. Positions are approximate.
const LTYPE={th:{n:'THAAD battery',s:'Stops ballistic missiles high up, over a huge area. Useless against drones and cruise missiles.',max:48,crew:90},pac:{n:'Patriot battery',s:'Stops ballistic missiles, cruise missiles and drones.',max:48,crew:80},nas:{n:'NASAMS battery',s:'Good against drones and cruise missiles.',max:36,crew:40},cr:{n:'C-RAM guns',s:'Last-ditch guns that guard one spot.',max:400,crew:15}};
const LANDDEF=[['th','Abu Dhabi','UAE',54.75,24.3],['th','Al Udeid','United States',51.2,25.05],
 ['pac','Al Udeid','United States',51.4,25.15],['pac','Al Dhafra','United States',54.45,24.3],['pac','Isa','United States',50.6,25.98],['pac','Dubai','UAE',55.42,25.12],['pac','Fujairah','UAE',56.3,25.12],['pac','Doha','Qatar',51.45,25.35],['pac','Dhahran','Saudi Arabia',50.05,26.35],
 ['nas','Muscat','Oman',58.3,23.55],['nas','Khasab','Oman',56.24,26.12],['nas','Ruwais','UAE',52.75,24.08],
 ['cr','Al Udeid','United States',51.3,25.1],['cr','Al Dhafra','United States',54.55,24.24],['cr','Isa','United States',50.58,25.9],['cr','Fujairah port','United States',56.34,25.17]];
const RADARS=[['Bandar Abbas',56.6,27.35],['Qeshm',55.6,26.72],['Jask',57.6,25.85],['Bandar Lengeh',54.6,26.75],['Sirik',57.2,26.65],['Asaluyeh',52.9,27.5],['Haji Abad',55.7,28.1]];
// Iran's war industry and support. Killing these slows how fast mobile launchers are replaced. Positions and names are invented.
// use: missile and drone factories, repair yards (faster rebuilds), fuel depots (trucks move more often), ammo dumps (missile stock)
const INDUSTRY=[['fact','Darab Missile Works','missile',54.55,28.6],['fact','Jiroft Missile Works','missile',57.75,28.6],['fact','Kahnuj Drone Factory','drone',57.7,27.95],['fact','Lamerd Drone Factory','drone',53.2,27.35,1],
 ['supp','Rudan Repair Yard','repair',57.2,27.45],['supp','Bastak Repair Yard','repair',54.35,27.2],['supp','Khamir Fuel Depot','fuel',55.6,27.0],['supp','Hajiabad Road Fuel Depot','fuel',56.3,27.8],['supp','Minab Fuel Depot','fuel',57.05,27.0],['supp','Lar Ammunition Dump','ammo',54.1,27.8],['supp','Fin Ammunition Dump','ammo',55.95,27.6],['supp','Bashagard Ammunition Dump','ammo',57.9,26.75]];
const USE={missile:'Builds anti-ship and ballistic missile launchers.',drone:'Builds attack drones and their launchers.',repair:'Speeds up every launcher rebuild.',fuel:'Keeps missile trucks moving. Without fuel they come out to fire less often.',ammo:'Holds missiles and drones. Destroying it burns part of the stockpile.'};
const GOVB=[['Hormozgan Provincial Government',56.27,27.185],['Defence Ministry Office, Bandar Abbas',56.24,27.21],['Ports Authority, Bandar Abbas',56.21,27.17],['Governor\'s Office, Qeshm',56.27,26.95],['Communications Ministry Station, Lar',54.32,27.69],['Governor\'s Office, Jask',57.77,25.66]];
