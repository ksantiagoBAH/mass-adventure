export const categories=['Christian initiation','Healing','Service of communion and mission'];
export const items=[
 {
  id:'baptism',title:'Baptism',group:0,alias:'font water',alt:'Water pours from a silver shell into a pool.',
  line:'A new life in Christ',
  gift:'In Baptism, Christ forgives sin, gives us new life and makes us members of his Church. This is the doorway to the other sacraments.',
  rite:'Water is poured over the head, or the person is immersed. The minister baptizes in the name of the Father, the Son and the Holy Spirit. A shell is one way to pour the water.',
  ask:'What if I was baptized in another church?',
  answer:'A valid Baptism is received only once. Tell your OCIA team where you were baptized and bring a record if you have one. They can help you understand your next step.',
  reading:'Romans 6:3–5',path:'romans/6',link:'#jesus/jordan',more:'At the Jordan',ccc:'251–264'
 },
 {
  id:'confirmation',title:'Confirmation',group:0,alias:'holy spirit chrism',alt:'A vessel of chrism beside a dove embroidered on red cloth.',
  line:'Sealed with the Holy Spirit',
  gift:'Confirmation strengthens the grace of Baptism. The Holy Spirit draws us closer to the Church and gives us courage to live and speak about our faith.',
  rite:'In the Latin Church, the minister lays a hand on the person and anoints the forehead with sacred chrism, a perfumed oil consecrated by a bishop. The words speak of the seal of the Holy Spirit.',
  ask:'Who will confirm me?',
  answer:'A bishop ordinarily confirms. A priest also confirms in particular circumstances, including when he baptizes an adult or receives a baptized Christian into full communion with the Catholic Church.',
  reading:'Acts 8:14–17',path:'acts/8',link:'#journey',more:'The OCIA journey',ccc:'265–270'
 },
 {
  id:'eucharist',title:'Eucharist',group:0,alias:'holy communion the mass',alt:'A gold chalice and a host on a paten beside wheat.',
  line:'Christ gives himself to us',
  gift:'At Mass, the sacrifice of Jesus on the cross is made present. In Holy Communion we receive Christ himself, who nourishes our life in him and unites us to one another.',
  rite:'During the Eucharistic Prayer, through the words of Christ and the action of the Holy Spirit, the bread and wine become his Body and Blood. Their appearances remain those of bread and wine.',
  ask:'Can I attend Mass before my first Communion?',
  answer:'Yes. You can listen, respond, sing and pray with the parish. If you are preparing to receive Communion for the first time, remain in your place in prayer during Communion and ask your OCIA team about preparation.',
  reading:'1 Corinthians 11:23–26',path:'1corinthians/11',link:'#walk/consecration',more:'The consecration',ccc:'271–294'
 },
 {
  id:'reconciliation',title:'Reconciliation',group:1,alias:'confession penance absolution',alt:'A violet stole rests on a wooden kneeler by the confessional screen.',
  line:'The way home after sin',
  gift:'In the sacrament of Penance, also called Confession, Christ forgives sins committed after Baptism and restores our relationship with God and the Church.',
  rite:'We come with sorrow for our sins and a desire to change, confess our sins to a priest and accept a penance. The priest gives absolution in Christ’s name. We carry out the penance afterward.',
  ask:'Do I go to Confession before Baptism?',
  answer:'No. Baptism itself forgives all prior sins. If you are already baptized, ask your OCIA team when and how to prepare for your first Confession.',
  reading:'John 20:19–23',path:'john/20',link:'#acts',more:'Pray with ACTS',ccc:'295–312'
 },
 {
  id:'anointing',title:'Anointing of the Sick',group:1,alias:'oil illness last rites',alt:'An open silver vessel of oil with an olive branch and white linen.',
  line:'Strength in serious illness',
  gift:'Christ offers peace, courage and strength to someone who is seriously ill or whose health is failing with age. The whole Church prays with the sick person.',
  rite:'A priest or bishop lays hands on the sick person and prays. In the Latin rite he normally anoints the forehead and hands with the Oil of the Sick.',
  ask:'Do we wait until someone is dying?',
  answer:'No. Contact the parish when serious illness or frailty from age puts someone in danger. The sacrament can be received again if an illness worsens or another serious illness arises.',
  reading:'James 5:14–15',path:'james/5',link:'#walk/intercessions',more:'The Universal Prayer',ccc:'313–320'
 },
 {
  id:'orders',title:'Holy Orders',group:2,alias:'ordination priest deacon bishop',alt:'A bishop’s mitre and pastoral staff with a green stole.',
  line:'Ordained to serve',
  gift:'Through Holy Orders, Christ continues the ministry he entrusted to the apostles. Bishops, priests and deacons each serve the Church in a distinct way.',
  rite:'At ordination a bishop lays his hands on the candidate’s head and prays the prayer of ordination. The mitre and staff pictured here belong to a bishop.',
  ask:'How do their roles differ?',
  answer:'A bishop shepherds a local Church. Priests work with him, celebrating Mass and offering sacramental forgiveness. Deacons proclaim the Gospel and serve in worship and charity, especially among those in need.',
  reading:'2 Timothy 1:6–7',path:'2timothy/1',link:'#walk/gospel',more:'The Gospel at Mass',ccc:'321–336'
 },
 {
  id:'matrimony',title:'Matrimony',group:2,alias:'marriage wedding spouses',alt:'Two gold wedding bands on ivory lace beside white flowers.',
  line:'A lifelong gift of self',
  gift:'In sacramental marriage, Christ gives a baptized man and woman grace to love each other faithfully for life, to welcome children and to help each other grow in holiness.',
  rite:'In the Latin Church the spouses confer the sacrament on each other by freely exchanging consent, normally before a priest or deacon and two witnesses. The rings are a lasting reminder of their vows.',
  ask:'What if I am already married?',
  answer:'Bring your questions to your parish priest or OCIA team early. They can listen privately and help you understand whether any steps are needed in your circumstances.',
  reading:'Mark 10:6–9',path:'mark/10',link:'#journey',more:'The OCIA journey',ccc:'337–350'
 }
];
export const still=(i:number)=>import.meta.env.BASE_URL+'sacraments/'+i+'.webp';
