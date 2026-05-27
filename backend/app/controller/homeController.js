
class HomeController {

index(req, res) {

const users = [
{
name: "Aditi",
email: "aditi@gmail.com",
address: { street: "A1", city: "Kolkata", state: "WB", country: "India" },
phone: "111",
website: "site1.com",
image: "img1"
},
{
name: "Riya",
email: "riya@gmail.com",
address: { street: "A2", city: "Delhi", state: "DL", country: "India" },
phone: "222",
website: "site2.com",
image: "img2"
},
{
name: "Adi",
email: "adi@gmail.com",
address: { street: "A3", city: "Kolkata", state: "WB", country: "India" },
phone: "333",
website: "site1.com",
image: "img1"
},
{
name: "Rai",
email: "rai@gmail.com",
address: { street: "A4", city: "Delhi", state: "DL", country: "India" },
phone: "444",
website: "site2.com",
image: "img2"
},
{
name: "Amit",
email: "amit@gmail.com",
address: { street: "A5", city: "Kolkata", state: "WB", country: "India" },
phone: "111",
website: "site1.com",
image: "img1"
}
];

res.render("home", {
title: "Home Page",
users: users
});

}

about(req, res) {
res.render("about", {
title: "About Page"
});
}

}

module.exports = new HomeController();




// class HomeController {

// constructor(name, email, address, phone, website, image){
//     this.name = name
//     this.email = email
//     this.address = address
//     this.phone = phone
//     this.website = website
//     this.image = image
// }

// }

// const getUsers = (req,res)=>{

// const users = [

// new HomeController("Aditi", "aditi@gmail.com", {street:"A1",city:"Kolkata",state:"WB",country:"India"},"111","site1.com","img1"),

// new HomeController("Riya", "riya@gmail.com", {street:"A2",city:"Delhi",state:"DL",country:"India"},"222","site2.com","img2"),

// new HomeController("Adi", "adi@gmail.com", {street:"A3",city:"Kolkata",state:"WB",country:"India"},"333","site1.com","img1"),

// new HomeController("Rai", "rai@gmail.com", {street:"A4",city:"Delhi",state:"DL",country:"India"},"444","site2.com","img2"),

// new HomeController("Adit", "aditi@gmail.com", {street:"A5",city:"Kolkata",state:"WB",country:"India"},"111","site1.com","img1"),

// new HomeController("Ri", "ri@gmail.com", {street:"A6",city:"Delhi",state:"DL",country:"India"},"222","site2.com","img2"),

// new HomeController("Aaaa", "aaaa@gmail.com", {street:"A7",city:"Kolkata",state:"WB",country:"India"},"111","site1.com","img1"),

// new HomeController("kipa", "kipa@gmail.com", {street:"A8",city:"Delhi",state:"DL",country:"India"},"222","site2.com","img2"),

// new HomeController("ccc", "ccc@gmail.com", {street:"A9",city:"Kolkata",state:"WB",country:"India"},"111","site1.com","img1"),

// new HomeController("piya", "piya@gmail.com", {street:"A10",city:"Delhi",state:"DL",country:"India"},"222","site2.com","img2"),

// new HomeController("Aditri", "aditri@gmail.com", {street:"A11",city:"Kolkata",state:"WB",country:"India"},"333","site1.com","img1"),

// new HomeController("Raiya", "raiya@gmail.com", {street:"A12",city:"Delhi",state:"DL",country:"India"},"444","site2.com","img2"),

// new HomeController("Adittiya", "adittiya@gmail.com", {street:"A13",city:"Kolkata",state:"WB",country:"India"},"111","site1.com","img1"),

// new HomeController("Riiiiii", "riiiii@gmail.com", {street:"A14",city:"Delhi",state:"DL",country:"India"},"222","site2.com","img2"),

// new HomeController("Abc", "abc@gmail.com", {street:"A15",city:"Kolkata",state:"WB",country:"India"},"111","site1.com","img1")

// ]

// res.render("home",{users})

// }

// module.exports = { getUsers }

//     about(req,res){
//         res.render('about',{
//             title:'About Page'
//         })
//     }
   





// module.exports=new HomeController()