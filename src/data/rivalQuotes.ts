/**
 * V8 Director's Cut — Idea 1: Ready-Room Rival Trash Talk & Family Encouragement.
 * One crisp pre-race quote tailored to the actual competitor in Lane 3 or stage.
 */
export function getReadyRoomQuote(params: {
  meetTitle: string;
  mainRivalName: string | null;
  playerTeam: string;
}): { speaker: string; quote: string } {
  const rival = (params.mainRivalName ?? '').toLowerCase();
  const title = params.meetTitle.toLowerCase();

  if (rival.includes('parker wheeler')) {
    return { speaker: 'Parker Wheeler', quote: 'You still owe me 0.28s, Halligan.' };
  }
  if (rival.includes('johnny kucek')) {
    return { speaker: 'Johnny Kucek', quote: 'Same deck, same caps — first to the wall buys Gatorade.' };
  }
  if (rival.includes('luke amerson')) {
    return { speaker: 'Luke Amerson', quote: 'Wildcats record stands tonight — come take it.' };
  }
  if (rival.includes('luke sandberg')) {
    return { speaker: 'Luke Sandberg', quote: 'Jackpot swim. Whoever loses buys waffle fries.' };
  }
  if (rival.includes('lucas waasdorp')) {
    return { speaker: 'Lucas Waasdorp', quote: 'Brought altitude speed all the way from Golden.' };
  }
  if (rival.includes('ian combs')) {
    return { speaker: 'Ian Combs', quote: 'Save your legs — final 50 decides everything.' };
  }
  if (rival.includes('jay litherland')) {
    return { speaker: 'Jay Litherland', quote: 'Show the world what Georgia swimming built.' };
  }
  if (rival.includes('ryan halligan')) {
    return { speaker: 'Ryan Halligan', quote: 'Beat me here and I owe you Chipotle.' };
  }
  if (rival.includes('uncle tim')) {
    return { speaker: 'Uncle Tim', quote: 'Stay calm on the first 100. Trust your turns.' };
  }
  if (rival.includes('pb ghost')) {
    return { speaker: 'Your PB Ghost', quote: 'Beat your best self — touch ahead of the line.' };
  }
  if (params.playerTeam === 'TWN' && title.includes('brisbane')) {
    return { speaker: 'Team Taiwan', quote: 'All of Taiwan is awake watching Lane 4.' };
  }
  if (title.includes('brisbane')) {
    return { speaker: 'Olympic Ready Room', quote: 'Lights on. Eight lanes. One shot at Gold.' };
  }
  if (title.includes('trials')) {
    return { speaker: 'Ready Room', quote: 'Touch Top 2 and your name goes on the team.' };
  }
  if (title.includes('ncaa')) {
    return { speaker: 'Deck Announcer', quote: 'Top 6 punch their ticket to Olympic Trials!' };
  }
  return {
    speaker: params.mainRivalName ?? 'Starter',
    quote: 'Clean start, sharp walls, empty the tank on the last 50.',
  };
}
