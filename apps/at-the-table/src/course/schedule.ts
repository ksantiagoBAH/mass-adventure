type Session={title:string;href:string;image:string;intro:string;guide?:[string,string,string,string]};
export const sessions:Session[]=[
 {title:'Introduction to OCIA',href:'journey',image:'course/0',intro:'Find out what to expect, who walks with you and where to bring your questions.'},
 {title:'Who Is Jesus?',href:'jesus',image:'gallery/christ',intro:'Follow Jesus from Bethlehem to the empty tomb in seven narrated paintings.'},
 {title:'The Bible',href:'bible',image:'course/1',intro:'Find your way through the 73 books of the Catholic Bible and practice looking up a passage.'},
 {title:'Mary and the Rosary',href:'prayer/rosary',image:'course/2',intro:'Pray one decade with Mary and reflect on a moment in the life of Jesus.'},
 {title:'The Saints',href:'saints',image:'gallery/icons-0',intro:'Meet six people whose choices brought the love of Christ into ordinary life.'},
 {title:'The Liturgical Year',href:'year',image:'year/5',intro:'Turn the illustrated wheel to discover how the Church moves through the seasons.'},
 {title:'What Is Advent?',href:'advent',image:'year/advent',intro:'Light the four candles of the wreath and explore hope, peace, joy and love.'},
 {title:'Prayer Life · ACTS',href:'acts',image:'year/acts-3',intro:'Learn four ways to speak with God, then take a quiet moment to pray in your own words.'},
 {title:'The Catholic Mass',href:'map',image:'course/3',intro:'Walk through the Mass, from the gathering of the community to the dismissal.'},
 {title:'The Seven Sacraments',href:'sacraments',image:'sacraments/0',intro:'Explore seven visible signs of grace and discover what each means for your journey.'},
 {title:'What Is Lent?',href:'session/lent',image:'lent/desert',intro:'Walk with Jesus into the desert and choose a way to pray, fast and give this week.'},
 {title:'Stations of the Cross',href:'session/stations',image:'course/5',intro:'Follow Jesus on the way to Calvary, one pause at a time.',
 guide:['Look along the walls of a Catholic church for fourteen numbered scenes. At each station, people pause to remember a moment of the Passion and pray. At the fifth station, Simon of Cyrene helps carry the cross.',
 'Who helped you carry a burden? Pray for that person, then think of someone whose burden you could share.','At the foot of the cross','jesus/cross']},
 {title:'Preparing for the Easter Vigil',href:'session/vigil',image:'course/6',intro:'Bring your questions about the night of light, Scripture, initiation and Eucharist.',
 guide:['The Vigil begins after nightfall. The light of the Easter candle spreads through the church. We listen to the story of salvation, celebrate initiation and gather for the Eucharist. Your part depends on the sacraments you have already received.',
 'Ask your sponsor where to meet, what you will be asked to say and which sacraments you will celebrate.','Review the sacraments','sacraments']},
 {title:'Holy Week',href:'session/holy-week',image:'course/7',intro:'Follow the journey from the palms of Jerusalem to Easter morning.',
 guide:['Palm Sunday opens Holy Week. On Holy Thursday evening we remember the Last Supper. Good Friday brings us to the cross. On Holy Saturday we wait at the tomb until the celebration of the Resurrection begins at the Easter Vigil.',
 'Read the Last Supper story with your sponsor. What do you notice when Jesus puts bread into the hands of his friends?','Visit the Last Supper','jesus/supper']},
 {title:'Reconciliation & Vigil Preparation',href:'session/practice',image:'sacraments/3',intro:'Prepare for the parish rehearsal with your sponsor and clarify your next steps.',
 guide:['The parish schedule brings sponsors and participants together in church for practice. If you are preparing for Baptism, you do not go to Confession before it. If you are already baptized, ask your parish team about the timing of Reconciliation.',
 'Walk through the celebration with your sponsor. Where will you stand, and what questions would you like to ask the priest?','Explore Reconciliation','sacraments/reconciliation']},
 {title:'Mystagogy',href:'session/mystagogy',image:'course/8',intro:'Return to the Easter celebrations and discover how they shape life beyond OCIA.',
 guide:['Mystagogy means growing in understanding of the mysteries we have celebrated. Like the disciples who recognized Jesus in the breaking of bread at Emmaus, we look back on what happened and begin to see it more clearly.',
 'Recall one sound, gesture or word from the Vigil. Share it with your sponsor and choose a way to stay connected with the parish this month.','Return to the Mass','map']}
];
export const imageFor=(s:Session)=>import.meta.env.BASE_URL+s.image+'.webp';
export const numberFor=(i:number)=>String(i+1).padStart(2,'0');
export function nextFeature(done:string[]){
 const index=sessions.findIndex(s=>!done.includes(s.href));
 return index<0?{index:0,label:'Review'}:{index,label:'Up next'};
}
export function sessionFor(hash:string){
 const path=hash.replace(/^#/,'');
 const i=sessions.findIndex(s=>path===s.href||path.startsWith(s.href+'/'));
 if(i!==-1)return i;
 if(path.startsWith('mass/')||path.startsWith('check/'))return 8;
 if(['prayer','prayer/mysteries'].includes(path))return 3;
 return -1;
}
