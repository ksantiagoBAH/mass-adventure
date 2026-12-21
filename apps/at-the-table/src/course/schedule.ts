import type {Locale} from '../Language';

type Session={date:string;title:string;href:string;image:string;intro:string;guide?:[string,string,string,string]};
export const sessions:Session[]=[
 {date:'2026-09-15',title:'Introduction to OCIA',href:'journey',image:'course/0',intro:'Find out what to expect, who walks with you and where to bring your questions.'},
 {date:'2026-09-29',title:'Who Is Jesus?',href:'jesus',image:'gallery/christ',intro:'Follow Jesus from Bethlehem to the empty tomb in seven narrated paintings.'},
 {date:'2026-10-06',title:'The Bible',href:'bible',image:'course/1',intro:'Find your way through the 73 books of the Catholic Bible and practice looking up a passage.'},
 {date:'2026-10-20',title:'Mary and the Rosary',href:'prayer/rosary',image:'course/2',intro:'Pray one decade with Mary and reflect on a moment in the life of Jesus.'},
 {date:'2026-11-03',title:'The Saints',href:'saints',image:'gallery/icons-0',intro:'Meet six people whose choices brought the love of Christ into ordinary life.'},
 {date:'2026-11-17',title:'The Liturgical Year',href:'year',image:'year/5',intro:'Turn the illustrated wheel to discover how the Church moves through the seasons.'},
 {date:'2026-12-01',title:'What Is Advent?',href:'advent',image:'year/advent',intro:'Light the four candles of the wreath and explore hope, peace, joy and love.'},
 {date:'2026-12-15',title:'Prayer Life · ACTS',href:'acts',image:'year/acts-3',intro:'Learn four ways to speak with God, then take a quiet moment to pray in your own words.'},
 {date:'2027-01-05',title:'The Catholic Mass',href:'map',image:'course/3',intro:'Walk through the Mass, from the gathering of the community to the dismissal.'},
 {date:'2027-01-19',title:'The Seven Sacraments',href:'sacraments',image:'sacraments/0',intro:'Explore seven visible signs of grace and discover what each means for your journey.'},
 {date:'2027-02-02',title:'What Is Lent?',href:'session/lent',image:'course/4',intro:'Prepare for Easter through prayer, fasting and giving to people in need.',
 guide:['Lent begins on Ash Wednesday, February 10 this year. Catholics make space for God by praying, going without something and sharing what they have. Those preparing for Baptism enter an especially important time of prayer with the parish.',
 'Choose one daily habit. Could you trade ten minutes of scrolling for prayer or a call to someone who feels alone?','Practice the ACTS prayer','acts']},
 {date:'2027-02-16',title:'Stations of the Cross',href:'session/stations',image:'course/5',intro:'Follow Jesus on the way to Calvary, one pause at a time.',
 guide:['Look along the walls of a Catholic church for fourteen numbered scenes. At each station, people pause to remember a moment of the Passion and pray. At the fifth station, Simon of Cyrene helps carry the cross.',
 'Who helped you carry a burden? Pray for that person, then think of someone whose burden you could share.','At the foot of the cross','jesus/cross']},
 {date:'2027-03-02',title:'Preparing for the Easter Vigil',href:'session/vigil',image:'course/6',intro:'Bring your questions about the night of light, Scripture, initiation and Eucharist.',
 guide:['The Vigil begins after nightfall. The light of the Easter candle spreads through the church. We listen to the story of salvation, celebrate initiation and gather for the Eucharist. Your part depends on the sacraments you have already received.',
 'Ask your sponsor where to meet, what you will be asked to say and which sacraments you will celebrate.','Review the sacraments','sacraments']},
 {date:'2027-03-16',title:'Holy Week',href:'session/holy-week',image:'course/7',intro:'Follow the journey from the palms of Jerusalem to Easter morning.',
 guide:['Palm Sunday opens Holy Week. On Holy Thursday evening we remember the Last Supper. Good Friday brings us to the cross. On Holy Saturday we wait at the tomb until the celebration of the Resurrection begins at the Easter Vigil.',
 'Read the Last Supper story with your sponsor. What do you notice when Jesus puts bread into the hands of his friends?','Visit the Last Supper','jesus/supper']},
 {date:'2027-03-23',title:'Reconciliation & Vigil Preparation',href:'session/practice',image:'sacraments/3',intro:'Prepare for the parish rehearsal with your sponsor and clarify your next steps.',
 guide:['The parish schedule brings sponsors and participants together in church for practice. If you are preparing for Baptism, you do not go to Confession before it. If you are already baptized, ask your parish team about the timing of Reconciliation.',
 'Walk through the celebration with your sponsor. Where will you stand, and what questions would you like to ask the priest?','Explore Reconciliation','sacraments/reconciliation']},
 {date:'2027-04-06',title:'Mystagogy',href:'session/mystagogy',image:'course/8',intro:'Return to the Easter celebrations and discover how they shape life beyond OCIA.',
 guide:['Mystagogy means growing in understanding of the mysteries we have celebrated. Like the disciples who recognized Jesus in the breaking of bread at Emmaus, we look back on what happened and begin to see it more clearly.',
 'Recall one sound, gesture or word from the Vigil. Share it with your sponsor and choose a way to stay connected with the parish this month.','Return to the Mass','map']}
];
export const imageFor=(s:Session)=>import.meta.env.BASE_URL+s.image+'.webp';
export const numberFor=(i:number)=>String(i+1).padStart(2,'0');
export const dateFor=(s:Session,locale:Locale)=>new Date(s.date+'T12:00:00').toLocaleDateString(locale==='tl'?'fil':locale,{month:'short',day:'numeric'});
// Compare calendar days, not elapsed hours across daylight saving changes.
export function featureAt(now:Date){
 const day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
 const monday=day-(now.getDay()+6)%7;
 const i=sessions.findIndex(s=>Date.parse(s.date)/86400000>=monday);
 if(i===-1)return {index:sessions.length-1,label:'Review'};
 return {index:i,label:Date.parse(sessions[i].date)/86400000<monday+7?'This week':'Up next'};
}
export function sessionFor(hash:string){
 const path=hash.replace(/^#/,'');
 const i=sessions.findIndex(s=>path===s.href||path.startsWith(s.href+'/'));
 if(i!==-1)return i;
 if(path.startsWith('mass/')||path.startsWith('check/'))return 8;
 if(['prayer','prayer/mysteries'].includes(path))return 3;
 return -1;
}
