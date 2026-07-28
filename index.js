const express = require("express");


let users = [];

let rooms = [
  {//room
    //room id
    id: 1,
    //player data
    player1: {
      name: "",
      tool: ""
    },
    //player data
    player2: {
      name: "",
      tool: ""
    }
  },
]

const app = express();
app.use(json());

app.post("")

app.listen(3000);