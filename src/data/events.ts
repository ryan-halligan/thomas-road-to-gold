import type { MeetAct } from './meets';
import type { StrokeId } from '../engine/raceEngine';

export interface EventChoiceEffect {
  speed?: number;
  endurance?: number;
  underwaters?: number;
  composure?: number;
  gpa?: number;
  fatigue?: number;
  taperBonus?: number;
  fitnessBank?: number;
  stroke?: { id: StrokeId; delta: number };
  strokeAll?: number;
  powerPtsBonus?: number;
  resultText: string;
}

export interface EventChoice {
  label: string;
  tag: string;
  effect: EventChoiceEffect;
}

export interface StoryEventCard {
  id: string;
  act: MeetAct;
  icon: string;
  category: string;
  title: string;
  body: string;
  /** Optional college ID filter for school-flavored Act 3 cards */
  onlyColleges?: string[];
  /** Optional national branch filter for Act 4 cards */
  onlyBranch?: 'usa' | 'taiwan';
  choices: EventChoice[];
}

/**
 * 40 personalized BitLife-style story & decision cards spanning all 4 Acts.
 * Zero repeats within a single career run.
 */
export const STORY_EVENTS: StoryEventCard[] = [
  // ===================== ACT 1: DYNAMO SWIM CLUB (12 cards) =====================
  {
    id: 'act1-relay-revenge',
    act: 1,
    icon: '🔥',
    category: 'Rivalry • SwimAtlanta',
    title: 'The 0.28s Medley Relay Heartbreak',
    body: 'Johnny Kucek, Colin Wintermeyer, and Yong King Tan (King Tan) are still fired up after losing the 400 Medley Relay to Parker Wheeler and SwimAtlanta by 0.28 seconds. They want extra relay starts after practice.',
    choices: [
      {
        label: 'Lock in for extra relay exchanges',
        tag: '+UW +COMP +FAT',
        effect: {
          underwaters: 2.8,
          composure: 2.0,
          fatigue: 10,
          stroke: { id: 'backstroke', delta: 1.5 },
          resultText: 'Your squad dialed in razor-sharp reactions. Parker better watch out!',
        },
      },
      {
        label: 'Challenge King Tan to a kick race',
        tag: '+END +SPD +FAT',
        effect: {
          endurance: 2.5,
          speed: 1.5,
          fatigue: 14,
          resultText: 'Brutal kick war! Legs feel like bricks, engine feels huge.',
        },
      },
      {
        label: 'Save your energy & joke in the parka',
        tag: '-FAT +COMP',
        effect: {
          fatigue: -12,
          composure: 2.5,
          taperBonus: 8,
          resultText: 'Smart chill session. Loose shoulders, fresh head.',
        },
      },
    ],
  },
  {
    id: 'act1-charlotte-futures',
    act: 1,
    icon: '💌',
    category: 'Dynamo Life',
    title: "Charlotte's Futures Cut",
    body: 'Your Dynamo girlfriend Charlotte already punched her Futures cut. She shoots you a grin across the deck: "Meet you at Futures?"',
    choices: [
      {
        label: 'Use it as fuel — extra 15m underwaters',
        tag: '+UW +BK +FAT',
        effect: {
          underwaters: 3.2,
          stroke: { id: 'backstroke', delta: 2.0 },
          fatigue: 11,
          resultText: 'Locked in! Every breakout cleared 15m cleanly.',
        },
      },
      {
        label: 'Grab smoothies & recover after practice',
        tag: '-FAT +COMP +GPA',
        effect: {
          fatigue: -16,
          composure: 3.0,
          gpa: 0.04,
          taperBonus: 10,
          resultText: 'Best recovery afternoon all season. Composure sky-high!',
        },
      },
    ],
  },
  {
    id: 'act1-jerry-tong-kick',
    act: 1,
    icon: '🦵',
    category: 'Teammate Challenge',
    title: 'Jerry Tong Calls Out a Kick Set',
    body: 'Jerry Tong tosses a spare kickboard at your lane: "10×100 fast kick, no fins. Loser buys Sour Patch Kids."',
    choices: [
      {
        label: 'Accept! All-out kick war',
        tag: '+END +UW +FAT',
        effect: {
          endurance: 3.2,
          underwaters: 2.0,
          fatigue: 15,
          resultText: 'Legs screamed, Jerry smiled, and you split negative on the last 3!',
        },
      },
      {
        label: 'Politely bow out & focus on turns',
        tag: '+COMP +UW',
        effect: {
          composure: 1.8,
          underwaters: 1.5,
          fatigue: 4,
          resultText: 'Jerry called you soft—your flip turns got way faster anyway.',
        },
      },
    ],
  },
  {
    id: 'act1-diego-flavia',
    act: 1,
    icon: '🏁',
    category: 'Dynamo Crew',
    title: "Diego's 50 Back Bet",
    body: 'Diego challenges you to a sudden-death 50 Back off the wedge while his younger sister Flavia holds the cheering sign from the stands.',
    choices: [
      {
        label: 'Blast the start & sprint every stroke',
        tag: '+SPD +BK +FAT',
        effect: {
          speed: 2.6,
          stroke: { id: 'backstroke', delta: 1.6 },
          fatigue: 8,
          resultText: 'Electric reaction! Flavia gave you a 10/10 scorecard.',
        },
      },
      {
        label: 'Beat him with a filthy 15m underwater',
        tag: '+UW +COMP',
        effect: {
          underwaters: 2.8,
          composure: 1.6,
          fatigue: 5,
          resultText: 'Diego barely surfaced before you touched the wall.',
        },
      },
    ],
  },
  {
    id: 'act1-acworth-wavefest',
    act: 1,
    icon: '🌊',
    category: 'Open Water',
    title: 'Acworth Wave Fest',
    body: 'Wind is chopping up Lake Acworth for Wave Fest. Coaches say it builds real toughness (#DynaDNA).',
    choices: [
      {
        label: 'Lead the draft pack through the chop',
        tag: '+END +COMP +FAT',
        effect: {
          endurance: 3.5,
          composure: 2.2,
          fatigue: 13,
          fitnessBank: 8,
          resultText: 'Swallowed a splash or two, came out tougher than nails.',
        },
      },
      {
        label: 'Skip open water for pool recovery',
        tag: '-FAT +PEAK',
        effect: {
          fatigue: -14,
          taperBonus: 10,
          resultText: 'Fresh shoulders and clean nails—ready for yardage.',
        },
      },
    ],
  },
  {
    id: 'act1-lake-lanier-3mi',
    act: 1,
    icon: '🏊',
    category: 'Charity Swim',
    title: 'Lake Lanier 3-Mile Swim Across America',
    body: 'Time to return to Lake Lanier for the 3-mile Swim Across America charity swim! Huge aerobic grind, huge heart.',
    choices: [
      {
        label: 'Swim the full 3 miles hard',
        tag: '+END +FR +FAT',
        effect: {
          endurance: 4.0,
          stroke: { id: 'freestyle', delta: 2.2 },
          fatigue: 16,
          fitnessBank: 10,
          resultText: 'Huge charity swim complete! Your aerobic base just leveled up.',
        },
      },
      {
        label: 'Cruise easy & enjoy the lake',
        tag: '+END +COMP',
        effect: {
          endurance: 1.8,
          composure: 2.4,
          fatigue: 5,
          resultText: 'Smiled the whole way across Lake Lanier.',
        },
      },
    ],
  },
  {
    id: 'act1-parka-zen',
    act: 1,
    icon: '🧥',
    category: 'Pre-Race Ritual',
    title: 'Parka Zen in the Ready Room',
    body: 'Every swimmer around you is jumping around hyped up. You zip your Dynamo parka up to your chin and tune everything out.',
    choices: [
      {
        label: 'Lock into full Parka Zen',
        tag: '+COMP +PEAK -FAT',
        effect: {
          composure: 3.4,
          taperBonus: 10,
          fatigue: -8,
          resultText: 'Heart rate dropped 12 bpm. Ice cold under the lights.',
        },
      },
      {
        label: 'Hype up Noah Cruceanu & John Koh',
        tag: '+SPD +COMP',
        effect: {
          speed: 1.6,
          composure: 1.8,
          fatigue: 3,
          resultText: 'Whole Dynamo deck started roaring!',
        },
      },
    ],
  },
  {
    id: 'act1-hospitality-candy',
    act: 1,
    icon: '🍬',
    category: 'Meet Deck Classic',
    title: 'Hospitality Tent Candy Raid',
    body: 'Between prelims and finals you discover an unguarded bowl of Sour Patch Kids in the meet hallway.',
    choices: [
      {
        label: 'Full Sour Patch Surge!',
        tag: '+SPD +PEAK +FAT',
        effect: {
          speed: 2.0,
          taperBonus: 9,
          fatigue: 6,
          resultText: 'Instant sugar lightning! Just pray it lasts past the 150 wall.',
        },
      },
      {
        label: 'Grab a banana like the Branches days',
        tag: '-FAT +END',
        effect: {
          fatigue: -10,
          endurance: 1.8,
          composure: 1.0,
          resultText: 'Classic Halligan fuel. Steady energy all night.',
        },
      },
    ],
  },
  {
    id: 'act1-minecraft-late',
    act: 1,
    icon: '🎮',
    category: 'Peachtree Middle',
    title: '11:30 PM Minecraft & Clash Royale',
    body: 'One more Clash Royale ladder push before 5:45 AM morning practice… your eyes say yes, your alarm clock says no.',
    choices: [
      {
        label: 'Play one more hour (for the clan!)',
        tag: '+COMP +FAT -GPA',
        effect: {
          composure: 2.0,
          fatigue: 13,
          gpa: -0.06,
          resultText: 'Won 3 trophies. Morning warm-up felt underwater in mud.',
        },
      },
      {
        label: 'Shut it down & sleep 9 hours',
        tag: '-FAT +GPA +PEAK',
        effect: {
          fatigue: -16,
          gpa: 0.08,
          taperBonus: 8,
          resultText: 'Woke up sharp and crushed the first main set!',
        },
      },
    ],
  },
  {
    id: 'act1-branches-flashback',
    act: 1,
    icon: '🐊',
    category: 'Throwback',
    title: 'Spotting the Alligator Yard Sign',
    body: 'You walk past the old Branches Swimmer of the Week alligator sign in the garage and remember Toby barking at the pool fence.',
    choices: [
      {
        label: 'Honor the roots — extra focus at practice',
        tag: '+COMP +ALL',
        effect: {
          composure: 2.5,
          strokeAll: 1.0,
          taperBonus: 6,
          resultText: 'Pure motivation. Remember why you started!',
        },
      },
      {
        label: 'Rest up & play fetch with Toby',
        tag: '-FAT +COMP',
        effect: {
          fatigue: -12,
          composure: 2.2,
          resultText: 'Toby still thinks you’re the fastest swimmer on earth.',
        },
      },
    ],
  },
  {
    id: 'act1-mrbeast-challenge',
    act: 1,
    icon: '📺',
    category: 'Pool Deck Humor',
    title: 'MrBeast Watch-Party Before Dual Meet',
    body: 'You queue up a MrBeast video on your phone in the bleachers while your coach warns everyone to stay stretched.',
    choices: [
      {
        label: 'Finish the video, stay relaxed',
        tag: '+COMP -FAT',
        effect: {
          composure: 2.4,
          fatigue: -9,
          resultText: 'Zero pre-race nerves. Smooth smile walking to the blocks.',
        },
      },
      {
        label: 'Get up & nail 20 min of dynamic mobility',
        tag: '+UW +SPD',
        effect: {
          underwaters: 2.0,
          speed: 1.4,
          fatigue: 2,
          resultText: 'Loose ankles = snappy dolphin kicks!',
        },
      },
    ],
  },
  {
    id: 'act1-uncle-tim-fly',
    act: 1,
    icon: '🦋',
    category: 'Family Dynasty',
    title: "Uncle Tim's 200 Fly Pep Talk",
    body: 'Uncle Tim texts you after your 2:10.38 200 Fly: "Not bad kid! Keep chasing my Georgia Tech & Olympic Trials time."',
    choices: [
      {
        label: 'Grind a brutal Butterfly power set',
        tag: '+FL +SPD +FAT',
        effect: {
          stroke: { id: 'butterfly', delta: 3.5 },
          speed: 1.6,
          fatigue: 12,
          resultText: 'Arms burning, fly stroke surging—Uncle Tim would be proud!',
        },
      },
      {
        label: 'Stick to Backstroke mastery',
        tag: '+BK +UW',
        effect: {
          stroke: { id: 'backstroke', delta: 2.2 },
          underwaters: 1.8,
          fatigue: 6,
          resultText: 'Doubled down on your signature stroke!',
        },
      },
    ],
  },

  // ===================== ACT 2: DUNWOODY HS & FAMILY (13 cards) =====================
  {
    id: 'act2-coach-dad-deck',
    act: 2,
    icon: '⏱️',
    category: 'Dunwoody Coach • Dad',
    title: 'Swimming for Coach Michael Halligan',
    body: 'Your dad, Michael Halligan, is pacing the Dunwoody pool deck with his stopwatch around his neck. He grins as you step up to the lane: "No special treatment at varsity practice, Thomas—show the Wildcats how we work the walls!"',
    choices: [
      {
        label: 'Lead the lane & crush Dad’s main set',
        tag: '+UW +END +FAT',
        effect: {
          underwaters: 3.0,
          endurance: 2.4,
          fatigue: 11,
          resultText: 'Coach Michael clicked his stopwatch and couldn’t hide the proud dad smile!',
        },
      },
      {
        label: 'Ask Dad for his veteran pacing advice',
        tag: '+COMP +PEAK -FAT',
        effect: {
          composure: 3.2,
          taperBonus: 10,
          fatigue: -6,
          resultText: 'Coach Dad broke down every split—your race IQ just jumped a level.',
        },
      },
    ],
  },
  {
    id: 'act2-mcauley-rings',
    act: 2,
    icon: '🏟️',
    category: 'GHSA State • McAuley',
    title: 'Warming Up Under the 1996 Rings',
    body: 'Walking onto the deck at Georgia Tech’s McAuley Aquatic Center, you look up at the 1996 Olympic heritage banners. Luke Amerson’s Dunwoody record is right there on the wall.',
    choices: [
      {
        label: 'Visualize breaking the school record',
        tag: '+COMP +BK +PEAK',
        effect: {
          composure: 3.0,
          stroke: { id: 'backstroke', delta: 1.8 },
          taperBonus: 10,
          resultText: 'Goosebumps. You belong in this water.',
        },
      },
      {
        label: 'Hammer extra breakout sprints in warm-up',
        tag: '+UW +SPD +FAT',
        effect: {
          underwaters: 2.5,
          speed: 2.0,
          fatigue: 9,
          resultText: 'Fastest warm-up dive of your life!',
        },
      },
    ],
  },
  {
    id: 'act2-nicholas-andrew',
    act: 2,
    icon: '🏆',
    category: 'Brothers Rivalry',
    title: 'Passing Nicholas & Andrew',
    body: 'Old meet sheets hit the kitchen table—your times just blew past both Nicholas Halligan and Andrew Halligan!',
    choices: [
      {
        label: 'Frame the split sheet (gentle brag)',
        tag: '+COMP +PEAK',
        effect: {
          composure: 3.2,
          taperBonus: 9,
          fatigue: -4,
          resultText: 'Two brothers down. Ryan is next on the whiteboard!',
        },
      },
      {
        label: 'Turn up the intensity to catch Ryan',
        tag: '+SPD +END +FAT',
        effect: {
          speed: 2.2,
          endurance: 2.0,
          fatigue: 11,
          resultText: 'No celebrating yet—eyes locked on the hardest brother.',
        },
      },
    ],
  },
  {
    id: 'act2-ryan-showdown',
    act: 2,
    icon: '⚔️',
    category: 'Hardest Brother',
    title: 'Ryan Halligan Challenges You!',
    body: 'Ryan leans over the lane line smirking: "Cool times, little bro. Still not touching my peak splits. Want a bragging-rights 200?"',
    choices: [
      {
        label: 'Race him head-to-head RIGHT NOW',
        tag: '+SPD +COMP +FAT',
        effect: {
          speed: 3.0,
          composure: 2.8,
          fatigue: 14,
          powerPtsBonus: 12,
          resultText: 'Down to the touch! Ryan admits you’re officially terrifying.',
        },
      },
      {
        label: 'Take notes & promise revenge at Futures',
        tag: '+UW +END',
        effect: {
          underwaters: 2.2,
          endurance: 2.2,
          fatigue: 5,
          resultText: 'Fuel banked for championship season.',
        },
      },
    ],
  },
  {
    id: 'act2-aunt-trisha-vandy',
    act: 2,
    icon: '⚓',
    category: 'Halligan Family',
    title: 'Aunt Trisha Calls from Vanderbilt',
    body: 'Aunt Trisha sends a Commodore hat and a lecture on balance: "Fast swims get noticed. Great grades open every door in Nashville!"',
    choices: [
      {
        label: 'Hit AP exam prep hard this week',
        tag: '+GPA +COMP -FAT',
        effect: {
          gpa: 0.14,
          composure: 1.8,
          fatigue: -10,
          resultText: 'GPA jumped! Stanford, Duke, GT & Vandy just looked closer.',
        },
      },
      {
        label: 'Thank her & squeeze in an extra swim',
        tag: '+END +FR +FAT',
        effect: {
          endurance: 2.4,
          stroke: { id: 'freestyle', delta: 1.8 },
          fatigue: 8,
          resultText: 'Respect the grind—pool comes first this week!',
        },
      },
    ],
  },
  {
    id: 'act2-aunt-kathleen-auburn',
    act: 2,
    icon: '🦅',
    category: 'Halligan Family',
    title: 'Aunt Kathleen Brings Auburn Energy',
    body: '"War Eagle, Thomas! Stop swimming like a nice guy and attack the first 50 like an SEC sprinter!"',
    choices: [
      {
        label: 'Train explosive first-50 sprint speed',
        tag: '+SPD +FAT',
        effect: {
          speed: 3.4,
          fatigue: 12,
          resultText: 'Explosive tempo! Your start off the wall just jumped a tier.',
        },
      },
      {
        label: 'Trust your smooth back-half patience',
        tag: '+END +COMP',
        effect: {
          endurance: 2.4,
          composure: 2.0,
          fatigue: 5,
          resultText: 'Calm front half, ruthless closing 50.',
        },
      },
    ],
  },
  {
    id: 'act2-aunt-moira-wake',
    act: 2,
    icon: '🎩',
    category: 'Halligan Family',
    title: 'Aunt Moira (Wake Forest) Drops Wisdom',
    body: 'Aunt Moira—spelled M-o-i-r-a, don’t you forget it—reminds you that championship poise beats panic every single time.',
    choices: [
      {
        label: 'Practice visualization & race tempo',
        tag: '+COMP +PEAK',
        effect: {
          composure: 3.2,
          taperBonus: 9,
          resultText: 'Unshakable poise under big-meet lights.',
        },
      },
      {
        label: 'Study & recover for recruiting season',
        tag: '+GPA -FAT',
        effect: {
          gpa: 0.1,
          fatigue: -12,
          resultText: 'Balanced mind, fresh body, rising GPA.',
        },
      },
    ],
  },
  {
    id: 'act2-aunt-amy-duke',
    act: 2,
    icon: '😈',
    category: 'Halligan Family',
    title: 'Aunt Amy Pitches Duke Academics',
    body: 'Aunt Amy sends a crisp Duke email: "Keep that GPA above 3.8 and you can literally pick between ACC glory and an Ivy-level degree!"',
    choices: [
      {
        label: 'Lock in with a tutor all week',
        tag: '+GPA +COMP',
        effect: {
          gpa: 0.16,
          composure: 1.5,
          fatigue: -8,
          resultText: 'Transcript gleaming! Elite academic schools took note.',
        },
      },
      {
        label: 'Trade study night for weight room power',
        tag: '+SPD +END +FAT',
        effect: {
          speed: 2.4,
          endurance: 1.8,
          fatigue: 11,
          gpa: -0.04,
          resultText: 'Stronger pull off every wall!',
        },
      },
    ],
  },
  {
    id: 'act2-cousin-alex-uga',
    act: 2,
    icon: '🐾',
    category: 'Halligan Family',
    title: 'Cousin Alex BeMiller Checks In from UGA',
    body: 'Cousin Alex invites you up to Athens for a Saturday visit: "Nothing compares to SEC duel-meet noise inside Gabrielsen Natatorium."',
    choices: [
      {
        label: 'Take the visit & soak up SEC energy',
        tag: '+COMP +PEAK -FAT',
        effect: {
          composure: 2.8,
          taperBonus: 8,
          fatigue: -10,
          powerPtsBonus: 8,
          resultText: 'Electric weekend in Athens! Recruiting buzz ticked up.',
        },
      },
      {
        label: 'Stay home and bank a double Saturday set',
        tag: '+END +UW +FAT',
        effect: {
          endurance: 2.8,
          underwaters: 2.0,
          fatigue: 12,
          resultText: 'Zero distractions. Pure yardage banked.',
        },
      },
    ],
  },
  {
    id: 'act2-parents-mac-mailers',
    act: 2,
    icon: '📬',
    category: 'Recruiting Mail',
    title: "Parents' Alma Mater Pitch!",
    body: 'Three thick recruiting packets hit the mailbox: Miami (Ohio), University at Buffalo, and Notre Dame. Mom & Dad are suspiciously excited.',
    choices: [
      {
        label: 'Read them all & boost GPA pride',
        tag: '+GPA +COMP -FAT',
        effect: {
          gpa: 0.1,
          composure: 2.5,
          fatigue: -8,
          resultText: 'Mom & Dad beamed all dinner long!',
        },
      },
      {
        label: 'Pin them on the wall as fuel for Top 10 offers',
        tag: '+SPD +UW +PTS',
        effect: {
          speed: 2.0,
          underwaters: 1.8,
          powerPtsBonus: 10,
          fatigue: 6,
          resultText: 'Chip on shoulder activated. Top-10 scouts watching!',
        },
      },
    ],
  },
  {
    id: 'act2-luke-amerson-tip',
    act: 2,
    icon: '🤝',
    category: 'Dunwoody Mentor',
    title: 'Luke Amerson Shares a Turn Secret',
    body: 'Wildcats standout Luke Amerson pulls you aside after practice: "Drop your chin early inside the flags—it shaves two tenths off every wall."',
    choices: [
      {
        label: 'Drill 50 straight flag flip-turns',
        tag: '+UW +BK +FAT',
        effect: {
          underwaters: 3.4,
          stroke: { id: 'backstroke', delta: 1.8 },
          fatigue: 9,
          resultText: 'Turns feel instantaneous now!',
        },
      },
      {
        label: 'Apply it smoothly & save your legs',
        tag: '+UW +PEAK',
        effect: {
          underwaters: 1.8,
          taperBonus: 8,
          fatigue: -4,
          resultText: 'Effortless speed off the wall.',
        },
      },
    ],
  },
  {
    id: 'act2-highschool-prom-vs-taper',
    act: 2,
    icon: '🕺',
    category: 'High School Life',
    title: 'Dunwoody Dance vs. Taper Rest',
    body: 'Friday night dance lands two days before a big showcase swim. Friends want you dancing past midnight.',
    choices: [
      {
        label: 'Go early, leave by 9:30 PM & hydrate',
        tag: '+COMP -FAT +PEAK',
        effect: {
          composure: 2.4,
          fatigue: -10,
          taperBonus: 8,
          resultText: 'Great photos AND fresh legs the next morning!',
        },
      },
      {
        label: 'Close down the dance floor!',
        tag: '+COMP +FAT',
        effect: {
          composure: 3.6,
          fatigue: 15,
          taperBonus: -8,
          resultText: 'Legendary memories. Slightly heavy calves.',
        },
      },
    ],
  },
  {
    id: 'act2-recruiting-video',
    act: 2,
    icon: '🎥',
    category: 'Recruiting Showcase',
    title: 'Posting Your 15m Underwater Reel',
    body: 'Coach Michael Halligan (Dad) films a crisp side-angle clip of your dolphin kicks tearing past the 15m mark. D1 coaches are checking DMs tonight.',
    choices: [
      {
        label: 'Send it to Top 25 coaching staffs',
        tag: '+PTS +COMP',
        effect: {
          powerPtsBonus: 14,
          composure: 2.0,
          fatigue: 2,
          resultText: 'Inbox lit up! Recruiting prestige spiked.',
        },
      },
      {
        label: 'Stay humble & keep grinding silently',
        tag: '+UW +END +FAT',
        effect: {
          underwaters: 2.4,
          endurance: 2.0,
          fatigue: 9,
          resultText: 'Let the scoreboard do all the talking.',
        },
      },
    ],
  },

  // ===================== ACT 3: NCAA & CSL (10 cards) =====================
  {
    id: 'act3-csl-sandberg',
    act: 3,
    icon: '⚡',
    category: 'College Swimming League',
    title: 'CSL Showdown vs. Sandberg & Waasdorp',
    body: 'Primetime lights! Dunwoody legend Luke Sandberg (UGA), Luke Amerson (BC), and Lucas Waasdorp (Colorado School of Mines) are chirping before the CSL Skins round.',
    choices: [
      {
        label: 'Go all-out sprint off every beep!',
        tag: '+SPD +FR +FAT',
        effect: {
          speed: 3.5,
          stroke: { id: 'freestyle', delta: 2.5 },
          fatigue: 13,
          powerPtsBonus: 12,
          resultText: 'Crowd erupted! You pushed Sandberg right to the touch.',
        },
      },
      {
        label: 'Rely on underwater breakouts to save energy',
        tag: '+UW +COMP',
        effect: {
          underwaters: 3.0,
          composure: 2.4,
          fatigue: 6,
          resultText: 'Ice cold efficiency under primetime cameras!',
        },
      },
    ],
  },
  {
    id: 'act3-texas-bowman',
    act: 3,
    icon: '🤘',
    category: 'Texas Longhorns',
    title: "Coach Bob Bowman's Underwater Test",
    body: 'Coach Bowman walks the bulkhead with a stopwatch: "Hit 12 dolphin kicks off every single wall this hour, or we run it back."',
    onlyColleges: ['texas'],
    choices: [
      {
        label: 'Crush the 12-kick standard!',
        tag: '+UW +SPD +FAT',
        effect: {
          underwaters: 4.5,
          speed: 2.2,
          fatigue: 15,
          resultText: 'Bowman gave a rare nod of approval. Huge upgrade!',
        },
      },
      {
        label: 'Focus on crisp stroke timing over kick count',
        tag: '+COMP +BK',
        effect: {
          composure: 2.8,
          stroke: { id: 'backstroke', delta: 2.0 },
          fatigue: 7,
          resultText: 'Clean, composed speed without redlining.',
        },
      },
    ],
  },
  {
    id: 'act3-indiana-looze',
    act: 3,
    icon: '🔴',
    category: 'Indiana Hoosiers',
    title: "Coach Ray Looze's Grind Week",
    body: 'Bloomington tradition: massive negative-split threshold sets that turn college swimmers into Olympic finalists.',
    onlyColleges: ['indiana'],
    choices: [
      {
        label: 'Go full Hoosier threshold mode',
        tag: '+END +BK +FAT',
        effect: {
          endurance: 4.5,
          stroke: { id: 'backstroke', delta: 2.4 },
          fatigue: 16,
          fitnessBank: 10,
          resultText: 'Brutal week—your taper payoff is going to be absurd.',
        },
      },
      {
        label: 'Protect your legs & prioritize recovery',
        tag: '-FAT +PEAK',
        effect: {
          fatigue: -16,
          taperBonus: 12,
          resultText: 'Stored energy ready to explode.',
        },
      },
    ],
  },
  {
    id: 'act3-midterms-week',
    act: 3,
    icon: '📚',
    category: 'Student-Athlete',
    title: 'NCAA Midterms Crunch',
    body: 'Two brutal exams land right in the middle of heavy winter training.',
    choices: [
      {
        label: 'Lock in at the library & skip one morning lift',
        tag: '+GPA -FAT +COMP',
        effect: {
          gpa: 0.14,
          fatigue: -12,
          composure: 2.0,
          resultText: 'Aced both exams and gave your shoulders a bonus break.',
        },
      },
      {
        label: 'Push through both lifts & cram late',
        tag: '+SPD +FAT -GPA',
        effect: {
          speed: 2.6,
          fatigue: 15,
          gpa: -0.08,
          resultText: 'Survived the week—barely. Needs sleep ASAP.',
        },
      },
    ],
  },
  {
    id: 'act3-conf-rivalry-dual',
    act: 3,
    icon: '📣',
    category: 'Conference Dual',
    title: 'NCAA Rivalry vs. Ian Combs',
    body: 'Ian Combs drops a blazing morning prelim split and stares across the warm-up lanes. Time to prove who owns the back half!',
    choices: [
      {
        label: 'Feed off the roar & send it early',
        tag: '+SPD +COMP +FAT',
        effect: {
          speed: 2.8,
          composure: 2.2,
          fatigue: 10,
          resultText: 'Statement swim! The whole pool deck went nuts.',
        },
      },
      {
        label: 'Stay locked in Parka Zen until the horn',
        tag: '+COMP +PEAK',
        effect: {
          composure: 3.4,
          taperBonus: 9,
          resultText: 'Pure ice. Silenced the opposing crowd.',
        },
      },
    ],
  },
  {
    id: 'act3-tech-suit-fit',
    act: 3,
    icon: '🩲',
    category: 'Championship Week',
    title: 'Fresh Championship Tech Suit',
    body: 'Equipment room hands you a brand-new carbon tech suit for championship week. Takes 20 minutes to squeeze on!',
    choices: [
      {
        label: 'Break it in smoothly for race feel',
        tag: '+PEAK +UW +COMP',
        effect: {
          taperBonus: 12,
          underwaters: 2.0,
          composure: 1.5,
          resultText: 'Feels like flying through glass!',
        },
      },
      {
        label: 'Save the tightest compression for finals',
        tag: '+PEAK -FAT',
        effect: {
          taperBonus: 10,
          fatigue: -6,
          resultText: 'Zero wasted energy before the big night.',
        },
      },
    ],
  },
  {
    id: 'act3-dryland-pr',
    act: 3,
    icon: '🏋️',
    category: 'Weight Room',
    title: 'New Vertical Jump & Pull-Up PR',
    body: 'Strength coach slaps another plate on the belt. You’re inches from an all-time program pull-up PR.',
    choices: [
      {
        label: 'Go for the max PR!',
        tag: '+SPD +FL +FAT',
        effect: {
          speed: 3.2,
          stroke: { id: 'butterfly', delta: 2.0 },
          fatigue: 13,
          resultText: 'CLANG! Whole weight room lost its mind.',
        },
      },
      {
        label: 'Stick to explosive plyometrics',
        tag: '+UW +SPD',
        effect: {
          underwaters: 2.5,
          speed: 1.8,
          fatigue: 6,
          resultText: 'Springy legs ready to launch off the blocks.',
        },
      },
    ],
  },
  {
    id: 'act3-family-dinner-call',
    act: 3,
    icon: '📞',
    category: 'Halligan Family',
    title: 'Sunday Halligan Family Group Call',
    body: 'Everyone piles on FaceTime—parents, Ryan, Andrew, Nicholas, and all the aunts debating whose conference is fastest.',
    choices: [
      {
        label: 'Laugh it off & soak up the love',
        tag: '-FAT +COMP +PEAK',
        effect: {
          fatigue: -15,
          composure: 3.0,
          taperBonus: 8,
          resultText: 'Reset your soul right before championship grind.',
        },
      },
      {
        label: 'Promise Uncle Tim you’re coming for #2',
        tag: '+COMP +PTS',
        effect: {
          composure: 2.4,
          powerPtsBonus: 10,
          resultText: 'Whole family went silent—then started cheering!',
        },
      },
    ],
  },
  {
    id: 'act3-recovery-icebath',
    act: 3,
    icon: '🧊',
    category: 'Sports Science',
    title: 'Ice Bath & Normatec Session',
    body: 'Trainer reserves the cryo lounge & compression boots for an hour before taper week kicks off.',
    choices: [
      {
        label: 'Full recovery protocol',
        tag: '-FAT +PEAK',
        effect: {
          fatigue: -22,
          taperBonus: 12,
          resultText: 'Legs feel brand new!',
        },
      },
      {
        label: 'Quick flush + light underwater filming',
        tag: '-FAT +UW',
        effect: {
          fatigue: -12,
          underwaters: 2.4,
          resultText: 'Spotted a tiny catch adjustment that speeds up breakouts.',
        },
      },
    ],
  },
  {
    id: 'act3-ncaa-banner-talk',
    act: 3,
    icon: '🎯',
    category: 'Captain Moment',
    title: 'Team Captain Pre-Meet Speech',
    body: 'Freshmen look nervously at the NCAA scoreboard. Coach points to you: "Say something to the room."',
    choices: [
      {
        label: 'Deliver a calm, inspiring speech',
        tag: '+COMP +PEAK',
        effect: {
          composure: 3.5,
          taperBonus: 10,
          resultText: 'Locked the whole roster in. Ready for war!',
        },
      },
      {
        label: 'Keep it short: "Have fun & hammer the walls"',
        tag: '+UW +SPD',
        effect: {
          underwaters: 2.0,
          speed: 2.0,
          fatigue: 2,
          resultText: 'Classic Thomas—cool, sharp, confident.',
        },
      },
    ],
  },

  // ===================== ACT 4: TRIALS & OLYMPICS (6 cards) =====================
  {
    id: 'act4-litherland-camp',
    act: 4,
    icon: '🥇',
    category: 'Olympic Training Camp',
    title: 'Sharing a Lane with Jay Litherland & Triplets',
    body: 'Olympic silver medalist Jay Litherland and his brothers Mick & Kevin line up next to you for a killer negative-split test set!',
    choices: [
      {
        label: 'Match Jay’s closing 50 stroke for stroke',
        tag: '+END +COMP +FAT',
        effect: {
          endurance: 3.5,
          composure: 3.2,
          fatigue: 12,
          resultText: 'Jay slapped the water: "You’re ready for the big stage, man!"',
        },
      },
      {
        label: 'Study his race pacing & save legs',
        tag: '+COMP +PEAK -FAT',
        effect: {
          composure: 3.0,
          taperBonus: 12,
          fatigue: -10,
          resultText: 'Olympic race IQ leveled up!',
        },
      },
    ],
  },
  {
    id: 'act4-usa-spotlight',
    act: 4,
    icon: '🇺🇸',
    category: 'Team USA Spotlight',
    title: 'NBC Cameras in the Ready Room',
    body: 'Red, white, and blue lights flash everywhere. A reporter asks if you’re thinking about passing Uncle Tim on the Halligan family ladder.',
    onlyBranch: 'usa',
    choices: [
      {
        label: 'Smile coolly: "I’m chasing Gold."',
        tag: '+COMP +PEAK',
        effect: {
          composure: 3.6,
          taperBonus: 10,
          resultText: 'Clip went viral across swim Twitter!',
        },
      },
      {
        label: 'Keep headphones on & stay in Parka Zen',
        tag: '-FAT +COMP',
        effect: {
          fatigue: -14,
          composure: 2.8,
          resultText: 'Zero distraction. Pure tunnel vision.',
        },
      },
    ],
  },
  {
    id: 'act4-taiwan-spotlight',
    act: 4,
    icon: '🇹🇼',
    category: 'Team Taiwan Spotlight',
    title: 'International Media Darling!',
    body: 'Taiwan news crews swarm the deck thrilled about the Georgia backstroker repping Team Taiwan with an underdog shot at history!',
    onlyBranch: 'taiwan',
    choices: [
      {
        label: 'Embrace the crowd & fuel up on confidence',
        tag: '+COMP +PEAK',
        effect: {
          composure: 4.0,
          taperBonus: 12,
          resultText: 'The whole arena is chanting your name!',
        },
      },
      {
        label: 'Quiet extra underwater polish',
        tag: '+UW +SPD',
        effect: {
          underwaters: 3.0,
          speed: 2.0,
          fatigue: 6,
          resultText: 'Sharper than ever heading into finals.',
        },
      },
    ],
  },
  {
    id: 'act4-olympic-village',
    act: 4,
    icon: '🌍',
    category: 'Olympic Village',
    title: 'Dining Hall Discipline Before Finals',
    body: 'The 24/7 Olympic Village buffet is insane—unlimited desserts, gelato, and energy drinks right before your final.',
    choices: [
      {
        label: 'Clean fuel, hydration & 9 hrs sleep',
        tag: '-FAT +PEAK +END',
        effect: {
          fatigue: -20,
          taperBonus: 14,
          endurance: 1.5,
          resultText: 'Peak championship freshness unlocked!',
        },
      },
      {
        label: 'One Sour Patch snack for good luck',
        tag: '+COMP +PEAK',
        effect: {
          composure: 2.5,
          taperBonus: 8,
          fatigue: -6,
          resultText: 'Familiar comfort calms every last nerve.',
        },
      },
    ],
  },
  {
    id: 'act4-final-taper-nerve',
    act: 4,
    icon: '⏱️',
    category: 'Championship Nerve',
    title: 'Taper Phantom Fatigue!',
    body: 'Two days out, your legs suddenly feel weird during warm-up. Every great swimmer knows the classic "taper madness" panic.',
    choices: [
      {
        label: 'Trust the taper! Do crisp 15m pops only',
        tag: '+PEAK +UW -FAT',
        effect: {
          taperBonus: 15,
          underwaters: 2.0,
          fatigue: -12,
          resultText: 'Classic taper madness conquered—rocket fuel loaded!',
        },
      },
      {
        label: 'Panic & swim an extra hard 400',
        tag: '+END +FAT -PEAK',
        effect: {
          endurance: 1.5,
          fatigue: 18,
          taperBonus: -12,
          resultText: 'Oof—burned precious taper glycogen!',
        },
      },
    ],
  },
  {
    id: 'act4-dad-mom-text',
    act: 4,
    icon: '❤️',
    category: 'Final Night',
    title: 'Text From Home Before the Olympic Final',
    body: '"From The Branches pool at age 5, to coaching you on the Dunwoody deck, to the biggest pool on Earth tonight. We’re already proud of you, Thomas. Have fun & fly off the walls!" — Mom & Coach Dad',
    choices: [
      {
        label: 'Breathe deep & step into history',
        tag: '+COMP +PEAK -FAT',
        effect: {
          composure: 4.0,
          taperBonus: 12,
          fatigue: -10,
          resultText: 'Heart full. Mind crystal clear. Time to win Gold!',
        },
      },
    ],
  },
];

export function pickNextStoryEvent(params: {
  act: MeetAct;
  seenIds: string[];
  committedCollegeId: string | null;
  branch: 'usa' | 'taiwan';
  seed: number;
}): StoryEventCard | null {
  const candidates = STORY_EVENTS.filter((ev) => {
    if (ev.act !== params.act) return false;
    if (params.seenIds.includes(ev.id)) return false;
    if (ev.onlyColleges && params.committedCollegeId) {
      if (!ev.onlyColleges.includes(params.committedCollegeId)) return false;
    } else if (ev.onlyColleges && !params.committedCollegeId) {
      return false;
    }
    if (ev.onlyBranch && ev.onlyBranch !== params.branch) return false;
    return true;
  });

  if (candidates.length === 0) return null;
  const idx = Math.abs(params.seed) % candidates.length;
  return candidates[idx];
}
