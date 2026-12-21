// Gregorian Easter (Meeus/Jones/Butcher). Work in local civil time.
function easterSunday(year:number){
 const a=year%19,b=Math.floor(year/100),c=year%100;
 const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3);
 const h=(19*a+b-Math.floor(b/4)-g+15)%30;
 const l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7;
 const m=Math.floor((a+11*h+22*l)/451);
 const n=h+l-7*m+114;
 return new Date(year,Math.floor(n/31)-1,n%31+1);
}
const plus=(d:Date,n:number)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const sunday=(d:Date)=>plus(d,(7-d.getDay())%7);
const advent=(year:number)=>sunday(new Date(year,10,27));
export const label=(d:Date)=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});

export function cycle(now:Date){
 const y=now.getFullYear()+Number(now>=advent(now.getFullYear()));
 const first=advent(y-1),christmas=new Date(y-1,11,25);
 const epiphany=sunday(new Date(y,0,2));
 const baptism=plus(epiphany,epiphany.getDate()>=7?1:7);
 const easter=easterSunday(y),end=advent(y);
 const boundaries=[first,christmas,plus(baptism,1),plus(easter,-46),plus(easter,-3),easter,plus(easter,50),end];
 function season(d:Date){return boundaries.filter(start=>start<=d).length-1}
 // Use the evening for the two transitions that begin with an evening Mass.
 const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const current=+today===+plus(christmas,-1)&&now.getHours()>=18?1:
  +today===+boundaries[4]&&now.getHours()<18?3:season(now);
 return {first,christmas,epiphany,baptism,easter,end,boundaries,current,season,today,y};
}

type Feast=[date:Date,title:string,note:string,image?:number|string];
type Season={name:string;color:string;feasts:Feast[]};
export function calendar(now:Date){
const {first,christmas,epiphany,baptism,easter,end,boundaries,current,season,today,y}=cycle(now);
const fixed=(month:number,day:number)=>new Date(month===12?y-1:y,month-1,day);
const second=sunday(plus(baptism,1));
const e=(n:number)=>plus(easter,n);
const march19=fixed(3,19),march25=fixed(3,25);
const joseph=march19>=e(-7)&&march19<easter?e(-8):march19.getDay()===0?plus(march19,1):march19;
const annunciation=march25>=e(-7)&&march25<=e(7)?e(8):march25.getDay()===0?plus(march25,1):march25;
const groups:Season[]=[
 {name:'Advent',color:'#663f89',feasts:[
 [first,'First Sunday of Advent','A new Church year begins with a season of waiting for Christ.'],
 [plus(first,7),'Second Sunday of Advent','John the Baptist calls us to prepare the way of the Lord.'],
 [fixed(12,8),'Immaculate Conception','Mary was preserved from original sin from the first moment of her life.',8],
 [fixed(12,12),'Our Lady of Guadalupe','We honor Mary under the title by which she is known throughout the Americas.',8],
 [plus(first,14),'Gaudete Sunday','The third Sunday invites us to rejoice. Look for the rose candle.'],
 [plus(first,21),'Fourth Sunday of Advent','All four candles are lit as Christmas draws near.']
 ]},
 {name:'Christmas',color:'#976027',feasts:[
 [christmas,'Christmas Day','We celebrate the birth of Jesus in Bethlehem. The season begins on Christmas Eve.'],
 [fixed(12,26),'Saint Stephen','We remember the first Christian martyr.'],
 [christmas.getDay()===0?plus(christmas,5):sunday(plus(christmas,1)),'The Holy Family','Jesus, Mary and Joseph share the ordinary joys and struggles of family life.'],
 [fixed(12,28),'The Holy Innocents','We remember the children killed by Herod in Bethlehem.'],
 [fixed(1,1),'Mary, Mother of God','Mary is the mother of Jesus, who is truly God and truly human.',8],
 [epiphany,'Epiphany','The Magi follow a star to Jesus, a light for all nations.'],
 [baptism,'Baptism of the Lord','Jesus is baptized in the Jordan. The Christmas season closes.','life-1']
 ]},
 {name:'Ordinary Time I',color:'#176053',feasts:[
 [second,'Second Sunday in Ordinary Time','The Sunday readings turn to the beginnings of Jesus’ ministry.'],
 [plus(second,7),'Sunday of the Word of God','The third Sunday draws our attention to the Scriptures.'],
 [fixed(1,25),'Conversion of Saint Paul','On the road to Damascus, Saul meets the risen Christ.',5],
 [fixed(2,2),'Presentation of the Lord','Mary and Joseph bring Jesus to the Temple, where Simeon recognizes him.',1]
 ]},
 {name:'Lent',color:'#553768',feasts:[
 [e(-46),'Ash Wednesday','Ashes mark the beginning of Lent, a time of prayer, fasting and giving.'],
 [e(-42),'First Sunday of Lent','Jesus spends forty days in the wilderness.'],
 [e(-35),'Second Sunday of Lent','The disciples see Jesus transfigured on the mountain.'],
 [fixed(2,22), 'Chair of Saint Peter', 'We remember the ministry of unity entrusted to Peter.', 'icons-4'],
 [e(-28),'Third Sunday of Lent','In parishes preparing the elect for Baptism, the first scrutiny is normally celebrated today.'],
 [e(-21),'Laetare Sunday','Rose vestments may mark this joyful fourth Sunday.'],
 [e(-14),'Fifth Sunday of Lent','The Church draws nearer to the Passion of Jesus.'],
 [joseph,'Saint Joseph','We honor Joseph, the husband of Mary and guardian of Jesus.',1],
 [e(-7),'Palm Sunday','Holy Week opens with palms and the reading of the Passion.',4]
 ]},
 {name:'Sacred Triduum',color:'#903333',feasts:[
 [e(-3),'Holy Thursday','The evening Mass of the Lord’s Supper opens the sacred three days.','life-3'],
 [e(-2),'Good Friday','We hear the Passion and venerate the cross.'],
 [e(-1),'Holy Saturday','The Church waits in silence at the tomb.'],
 [e(-1),'Easter Vigil','After nightfall the Easter candle is lit and the Church welcomes new members.',5],
 [e(0),'Easter Sunday','The Triduum ends with Evening Prayer on Easter Sunday.',5]
 ]},
 {name:'Easter',color:'#975821',feasts:[
 [e(0),'Easter Sunday','Christ is risen. The fifty days of Easter begin at the Vigil.'],
 [e(7),'Divine Mercy Sunday','The second Sunday of Easter celebrates the mercy of the risen Lord.'],
 [annunciation,'Annunciation of the Lord','Mary says yes to God. When this solemnity falls during Holy Week or the Easter octave, it is celebrated after the octave.',8],
 [e(21),'Good Shepherd Sunday','On the fourth Sunday of Easter we hear Jesus speak of his sheep.'],
 [fixed(4,29), 'Saint Catherine of Siena', 'We remember a Dominican woman and Doctor of the Church.', 6],
 [fixed(5,3), 'Saints Philip and James', 'The Church honors two of the Twelve.', 2],
 [e(42),'Ascension of the Lord','Jesus ascends to the Father. Chicago celebrates on Sunday. Some dioceses observe the preceding Thursday.'],
 [fixed(5,14), 'Saint Matthias', 'Matthias joins the apostles as a witness to the Resurrection.', 5],
 [e(49),'Pentecost','The Holy Spirit descends on the disciples, bringing Easter to its close.',7]
 ]},
 {name:'Ordinary Time II',color:'#336244',feasts:[
 [e(50),'Mary, Mother of the Church','On the Monday after Pentecost we remember Mary’s care for the Church.',8],
 [e(56),'Trinity Sunday','One God in three Persons, Father, Son and Holy Spirit.',7],
 [e(63),'Corpus Christi','We celebrate the Body and Blood of Christ in the Eucharist.','life-3'],
 [fixed(5,31),'Visitation','Mary visits Elizabeth, who greets her with joy.',8],
 [e(68),'Sacred Heart of Jesus','The heart of Christ is a sign of his love for humanity.','christ'],
 [e(69),'Immaculate Heart of Mary','We remember how Mary treasured the words of Jesus in her heart.',8],
 [fixed(6,24),'Birth of John the Baptist','John prepares the way for Jesus.','life-1'],
 [fixed(6,29),'Saints Peter and Paul','Two apostles with different callings share one mission.','icons-4'],
 [fixed(7,3), 'Saint Thomas', 'Thomas recognizes the risen Jesus as his Lord and God.', 5],
 [fixed(7,22),'Saint Mary Magdalene','Mary encounters the risen Lord and brings the news to the disciples.',5],
 [fixed(8,6),'Transfiguration','Jesus reveals his glory to Peter, James and John.','christ'],
 [fixed(8,15),'Assumption of Mary','Mary is taken body and soul into heavenly glory.',8],
 [fixed(8,24), 'Saint Bartholomew', 'The Church honors one of the Twelve Apostles.', 2],
 [fixed(8,27), 'Saint Monica', 'Monica prayed faithfully for her son Augustine.', 'icons-3'],
 [fixed(9,8),'Nativity of Mary','The Church celebrates the birth of Mary.',8],
 [fixed(9,14),'Exaltation of the Holy Cross','We honor the cross as a sign of the victory of Christ.',4],
 [fixed(9,21), 'Saint Matthew', 'Jesus calls a tax collector to follow him.', 'christ'],
 [fixed(9,29),'Michael, Gabriel and Raphael','The Church celebrates the three archangels.'],
 [fixed(10,1), 'Saint Thérèse of Lisieux', 'Thérèse practiced love through small, everyday actions.', 'icons-5'],
 [fixed(10,4),'Saint Francis of Assisi','Francis chose a life of poverty and service.','icons-0'],
 [fixed(10,7),'Our Lady of the Rosary','With Mary we contemplate the mysteries of Christ.',8],
 [fixed(10,15), 'Saint Teresa of Ávila', 'Teresa described prayer as friendship with God.', 'icons-1'],
 [fixed(10,18), 'Saint Luke', 'We remember the evangelist associated with the Gospel of Luke and Acts.', 6],
 [fixed(10,28), 'Saints Simon and Jude', 'The Church celebrates these two apostles together.', 2],
 [fixed(11,1),'All Saints','We celebrate all the saints, known and unknown.'],
 [fixed(11,2),'All Souls','We pray for all the faithful departed.',4],
 [fixed(11,3), 'Saint Martin de Porres', 'Martin cared for the poor and sick in Lima.', 'icons-2'],
 [fixed(11,9),'Dedication of the Lateran Basilica','We celebrate the dedication of the cathedral of the Bishop of Rome.'],
 [plus(end,-7),'Christ the King','The last Sunday of the liturgical year celebrates Christ as King of the Universe.','christ']
 ]}
];
// Keep both Easter Sunday entries at the shared Triduum boundary.
const seasons=groups.map((group,i)=>{
 const last=plus(boundaries[i+1],i===3||i===4?0:-1);
 const range=label(boundaries[i])+(i===4?' evening':'')+' – '+label(last)+(i===3?' before the evening Mass':i===4?' evening':'');
 const feasts=groups.flatMap((g,j)=>g.feasts.filter(([date])=> (+date===+easter?j:season(date))===i))
  .sort((a,b)=>+a[0]- +b[0]);
 return {...group,range,feasts};
});
return {seasons,current,today};
}
export const picture=(id:number|string)=>import.meta.env.BASE_URL+(typeof id==='number'?'year/':'gallery/')+id+'.webp';
