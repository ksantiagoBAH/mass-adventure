// U.S. national calendar, with the Sunday Ascension observed in Chicago.
// Dates follow the parish's 2026–27 OCIA year. Evening transitions share a civil date.
type Feast=[date:string,title:string,note:string,image?:number|string];
type Season={name:string;start:string;range:string;color:string;feasts:Feast[]};
export const seasons:Season[]=[
 {name:'Advent',start:'2026-11-29',range:'Nov 29 – Dec 24',color:'#663f89',feasts:[
 ['11-29','First Sunday of Advent','A new Church year begins with a season of waiting for Christ.'],
 ['12-06','Second Sunday of Advent','John the Baptist calls us to prepare the way of the Lord.'],
 ['12-08','Immaculate Conception','Mary was preserved from original sin from the first moment of her life.',8],
 ['12-12','Our Lady of Guadalupe','We honor Mary under the title by which she is known throughout the Americas.',8],
 ['12-13','Gaudete Sunday','The third Sunday invites us to rejoice. Look for the rose candle.'],
 ['12-20','Fourth Sunday of Advent','All four candles are lit as Christmas draws near.']
 ]},
 {name:'Christmas',start:'2026-12-25',range:'Dec 25 – Jan 10',color:'#976027',feasts:[
 ['12-25','Christmas Day','We celebrate the birth of Jesus in Bethlehem. The season begins on Christmas Eve.'],
 ['12-26','Saint Stephen','We remember the first Christian martyr.'],
 ['12-27','The Holy Family','Jesus, Mary and Joseph share the ordinary joys and struggles of family life.'],
 ['12-28','The Holy Innocents','We remember the children killed by Herod in Bethlehem.'],
 ['01-01','Mary, Mother of God','Mary is the mother of Jesus, who is truly God and truly human.',8],
 ['01-03','Epiphany','The Magi follow a star to Jesus, a light for all nations.'],
 ['01-10','Baptism of the Lord','Jesus is baptized in the Jordan. The Christmas season closes.','life-1']
 ]},
 {name:'Ordinary Time I',start:'2027-01-11',range:'Jan 11 – Feb 9',color:'#176053',feasts:[
 ['01-17','Second Sunday in Ordinary Time','The Sunday readings turn to the beginnings of Jesus’ ministry.'],
 ['01-24','Sunday of the Word of God','The third Sunday draws our attention to the Scriptures.'],
 ['01-25','Conversion of Saint Paul','On the road to Damascus, Saul meets the risen Christ.',5],
 ['02-02','Presentation of the Lord','Mary and Joseph bring Jesus to the Temple, where Simeon recognizes him.',1]
 ]},
 {name:'Lent',start:'2027-02-10',range:'Feb 10 – Mar 25 before the evening Mass',color:'#553768',feasts:[
 ['02-10','Ash Wednesday','Ashes mark the beginning of Lent, a time of prayer, fasting and giving.'],
 ['02-14','First Sunday of Lent','Jesus spends forty days in the wilderness.'],
 ['02-21','Second Sunday of Lent','The disciples see Jesus transfigured on the mountain.'],
 ['02-22', 'Chair of Saint Peter', 'We remember the ministry of unity entrusted to Peter.', 'icons-4'],
 ['02-28','Third Sunday of Lent','In parishes preparing the elect for Baptism, the first scrutiny is normally celebrated today.'],
 ['03-07','Laetare Sunday','Rose vestments may mark this joyful fourth Sunday.'],
 ['03-14','Fifth Sunday of Lent','The Church draws nearer to the Passion of Jesus.'],
 ['03-19','Saint Joseph','We honor Joseph, the husband of Mary and guardian of Jesus.',1],
 ['03-21','Palm Sunday','Holy Week opens with palms and the reading of the Passion.',4]
 ]},
 {name:'Sacred Triduum',start:'2027-03-25',range:'Mar 25 evening – Mar 28 evening',color:'#903333',feasts:[
 ['03-25','Holy Thursday','The evening Mass of the Lord’s Supper opens the sacred three days.','life-3'],
 ['03-26','Good Friday','We hear the Passion and venerate the cross.'],
 ['03-27','Holy Saturday','The Church waits in silence at the tomb.'],
 ['03-27','Easter Vigil','After nightfall the Easter candle is lit and the Church welcomes new members.',5],
 ['03-28','Easter Sunday','The Triduum ends with Evening Prayer on Easter Sunday.',5]
 ]},
 {name:'Easter',start:'2027-03-28',range:'Mar 28 – May 16',color:'#975821',feasts:[
 ['03-28','Easter Sunday','Christ is risen. The fifty days of Easter begin at the Vigil.'],
 ['04-04','Divine Mercy Sunday','The second Sunday of Easter celebrates the mercy of the risen Lord.'],
 ['04-05','Annunciation of the Lord','Mary says yes to God. In 2027 this celebration moves from Holy Thursday to after the Easter octave.',8],
 ['04-18','Good Shepherd Sunday','On the fourth Sunday of Easter we hear Jesus speak of his sheep.'],
 ['04-29', 'Saint Catherine of Siena', 'We remember a Dominican woman and Doctor of the Church.', 6],
 ['05-03', 'Saints Philip and James', 'The Church honors two of the Twelve.', 2],
 ['05-09','Ascension of the Lord','Jesus ascends to the Father. Chicago celebrates on Sunday. Some dioceses observe Thursday, May 6.'],
 ['05-14', 'Saint Matthias', 'Matthias joins the apostles as a witness to the Resurrection.', 5],
 ['05-16','Pentecost','The Holy Spirit descends on the disciples, bringing Easter to its close.',7]
 ]},
 {name:'Ordinary Time II',start:'2027-05-17',range:'May 17 – Nov 27',color:'#336244',feasts:[
 ['05-17','Mary, Mother of the Church','On the Monday after Pentecost we remember Mary’s care for the Church.',8],
 ['05-23','Trinity Sunday','One God in three Persons, Father, Son and Holy Spirit.',7],
 ['05-30','Corpus Christi','We celebrate the Body and Blood of Christ in the Eucharist.','life-3'],
 ['05-31','Visitation','Mary visits Elizabeth, who greets her with joy.',8],
 ['06-04','Sacred Heart of Jesus','The heart of Christ is a sign of his love for humanity.','christ'],
 ['06-05','Immaculate Heart of Mary','We remember how Mary treasured the words of Jesus in her heart.',8],
 ['06-24','Birth of John the Baptist','John prepares the way for Jesus.','life-1'],
 ['06-29','Saints Peter and Paul','Two apostles with different callings share one mission.','icons-4'],
 ['07-03', 'Saint Thomas', 'Thomas recognizes the risen Jesus as his Lord and God.', 5],
 ['07-22','Saint Mary Magdalene','Mary encounters the risen Lord and brings the news to the disciples.',5],
 ['08-06','Transfiguration','Jesus reveals his glory to Peter, James and John.','christ'],
 ['08-15','Assumption of Mary','Mary is taken body and soul into heavenly glory.',8],
 ['08-24', 'Saint Bartholomew', 'The Church honors one of the Twelve Apostles.', 2],
 ['08-27', 'Saint Monica', 'Monica prayed faithfully for her son Augustine.', 'icons-3'],
 ['09-08','Nativity of Mary','The Church celebrates the birth of Mary.',8],
 ['09-14','Exaltation of the Holy Cross','We honor the cross as a sign of the victory of Christ.',4],
 ['09-21', 'Saint Matthew', 'Jesus calls a tax collector to follow him.', 'christ'],
 ['09-29','Michael, Gabriel and Raphael','The Church celebrates the three archangels.'],
 ['10-01', 'Saint Thérèse of Lisieux', 'Thérèse practiced love through small, everyday actions.', 'icons-5'],
 ['10-04','Saint Francis of Assisi','Francis chose a life of poverty and service.','icons-0'],
 ['10-07','Our Lady of the Rosary','With Mary we contemplate the mysteries of Christ.',8],
 ['10-15', 'Saint Teresa of Ávila', 'Teresa described prayer as friendship with God.', 'icons-1'],
 ['10-18', 'Saint Luke', 'We remember the evangelist associated with the Gospel of Luke and Acts.', 6],
 ['10-28', 'Saints Simon and Jude', 'The Church celebrates these two apostles together.', 2],
 ['11-01','All Saints','We celebrate all the saints, known and unknown.'],
 ['11-02','All Souls','We pray for all the faithful departed.',4],
 ['11-03', 'Saint Martin de Porres', 'Martin cared for the poor and sick in Lima.', 'icons-2'],
 ['11-09','Dedication of the Lateran Basilica','We celebrate the dedication of the cathedral of the Bishop of Rome.'],
 ['11-21','Christ the King','The last Sunday of the liturgical year celebrates Christ as King of the Universe.','christ']
 ]}
];
export const picture=(id:number|string)=>import.meta.env.BASE_URL+(typeof id==='number'?'year/':'gallery/')+id+'.webp';
