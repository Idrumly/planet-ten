export function continueDestination(profile,opening,story={}){
 const path=profile.chapterOne?(story.destination==='/planet-ten/spelling/spelling-hall.html'?story.destination:'/planet-ten/spelling/flower-garden.html'):profile.started||opening||story.introPassed?'/planet-ten/spelling/tutorial-opening.html':'/planet-ten/spelling/adventure.html';
 const q=new URLSearchParams({bee:profile.bee});if(path.includes('flower-garden'))q.set('source','teacher');
 return path+'?'+q;
}
export function availableReplays(profile,story={}){return {introduction:!!story.introCompleted,tutorial:!!profile.chapterOne};}
