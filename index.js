const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const server = require("http").createServer(app);
const io = require("socket.io")(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
let online = 0;

//read data base
function ReadData(File) {
  FilePath = path.join(__dirname, "data/" + File);
  try {
    const FileData = fs.readFileSync(FilePath, 'utf-8');
    return JSON.parse(FileData);
  }
  catch (err) {
    return "err: " + err
  }
}
let Accounts = ReadData("accounts.json");
let Rooms = ReadData("rooms.json");

app.use(express.json());

//add check if account is exist
app.post("/newAccount", (req, res) => { //name? password?
  const name = req.body.userName;
  const password = req.body.userPassword;
  if (!name || !password) return res.send("Password or UserName is Empty!");
  FilePath = path.join(__dirname, "data/accounts.json");
  const newAccount = {
    "userId": Accounts.length + 1,
    "userName": name,
    "userPassword": password
  }
  try {
    Accounts = ReadData("accounts.json");
    Accounts.push(newAccount);
    fs.writeFileSync(FilePath, JSON.stringify(Accounts), "utf-8");
    return res.send({ message: "new Account is Created", status: true });
  }
  catch (err) {
    return res.send({ message: "Faild Create new Account. err: " + err, status: false });
  }

});
app.post("/newRoom", (req, res) => {
  const OwnerName = req.body.owner.name;
  const password = req.body.roomPassword;

  if (!OwnerName) return res.send({ message: "No username Found You must login first", status: false });
  let NewRoomId = Math.random();
  const newRoom =
  {
    "roomId": NewRoomId,
    "roomPassword": password,
    "owner": {
      "name": OwnerName,
      "used": "wating"
    },
    "guest": {
      "name": null,
      "used": "wating"
    }
  }

  try {
    const FilePath = path.join(__dirname, "data/rooms.json");
    Rooms = ReadData("rooms.json");
    Rooms.push(newRoom);
    fs.writeFileSync(FilePath, JSON.stringify(Rooms), "utf-8");
    return res.send({ message: "Room created success", roomId: NewRoomId, status: true })
  }
  catch (err) {
    return res.send({ message: "Can't create new room see the err: " + err, status: false });
  }

});

//join use roomId
app.post('/joinRoom', (req, res) => {
  const roomId = req.body.roomId;
  if (!roomId) return res.send("room is empty");

  try {
    Rooms = ReadData("rooms.json");
    const room = Rooms.find(room => room.roomId === roomId);
    if (room === undefined) throw new Error("undefined Room .")
    // need a pig work with socket.io back later..
    return res.send({ message: "the room finded", content: room, status: true });

  }
  catch (err) {
    return res.send({ message: "the room is not exist..", status: false });
  }
})

//remove the room after finish
app.post('/clearRoom', (req, res) => {
  const roomId = req.body.roomId;
  if (!roomId) return res.send("roomId id is empty");

  try {
    Rooms = ReadData("rooms.json");
    const filterRooms = Rooms.filter(room => room.roomId != roomId);
    if (filterRooms.length === Rooms.length) throw new Error("Room cleared")
    const FilePath = path.join(__dirname, "data/rooms.json");
    fs.writeFileSync(FilePath, JSON.stringify(filterRooms), "utf-8");
    return res.send({ message: "success room clear", status: true });
  }
  catch (err) {
    return res.send({ message: "failed room clear err: " + err, status: false });
  }
})

app.get("/", (req, res) => {
  res.send('<h1>The Server is working! Check your terminal and data folder.</h1>');
});



//[rock,paper,scissors]
app.get("/action", (req, res) => {
  //target room
  const roomId = req.body.roomId;
  //who do that action
  const Player = req.body.player;
  //what is action
  const action = req.body.action;

  //get allrooms for know what what is the data now
})

io.on("connection", socket => {
  online += 1;
  io.emit("online", { online: online });
  //socket.emit("action", {roomId, player, action})
  socket.on("action", data => {
    //here the roomupdate then send it
    console.log(data)









    // get data from rooms
    Rooms = ReadData("rooms.json");




    try{
      // find the rooms from the data
      let roomFind = Rooms.find(room => room.roomId === data.roomId);

      // delete the room after get the data for add it next and update it


      //logic of who is send the data to edit it without edit the other player
      let ownerUsed;
      let guestUsed;
      if (data.player === "owner") {
        ownerUsed = data.action;
        guestUsed = roomFind.guest.used;
      }
      else {
        ownerUsed = roomFind.owner.used;
        guestUsed = data.action;
      }



      // edit the find room data
      let roomNew = {
        "roomId": roomFind.roomId,
        "roomPassword": roomFind.roomPassword,
        "owner": {
          "name": roomFind.owner.name,
          "used": ownerUsed //condition
        },
        "guest": {
          "name": roomFind.guest.name,
          "used": guestUsed //condition
        }
      }

      //update the rooms data then can requiest get the new data with the Id
      let filterRooms = Rooms.filter(room => room.roomId != data.roomId);
      filterRooms.push(roomNew)


      try {
        FilePath = path.join(__dirname, "data/room.json");
        fs.writeFileSync(FilePath, JSON.stringify(filterRooms), "utf-8");
        console.log("update that room") //i think'll make it comment for debug mybe
      }
      catch (err) {
        console.log("fs has problem i dont think that will happen if that happen you have bad luck err: " + err);
      }



      //update for all mybe add who have the roomid only
      // io.emit("action", data);
      //make ti send the room data to all? mybe
      io.emit("action", roomNew)// the front end take a filter to get the right room with it;
    }
    catch(err){
      io.emit("action", {message: "not room find", status: true});
    }
  })
})
io.on("disconnect", () => {
  online -= 1;
  io.emit("online", { online: online })
})

server.listen(3000);