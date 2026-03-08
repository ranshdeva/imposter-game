const express = require("express")
const http = require("http")
const { Server } = require("socket.io")

const app = express()
const server = http.createServer(app)
const io = new Server(server)

app.use(express.static(__dirname))

const rooms = {}

const words = [
"pizza",
"beach",
"school",
"computer",
"jungle",
"airplane",
"restaurant",
"basketball",
"mountain",
"library"
]

io.on("connection", socket => {

socket.on("join", ({name,room}) => {

socket.join(room)

socket.name = name
socket.room = room

if(!rooms[room])
rooms[room] = []

rooms[room].push(socket)

io.to(room).emit("players", rooms[room].map(s => s.name))

if(rooms[room].length >= 3)
startGame(room)

})

socket.on("clue", clue => {

io.to(socket.room).emit("clue", socket.name + ": " + clue)

})

socket.on("disconnect", () => {

const room = socket.room

if(!room || !rooms[room]) return

rooms[room] = rooms[room].filter(s => s !== socket)

io.to(room).emit("players", rooms[room].map(s => s.name))

})

})

function startGame(room){

const players = rooms[room]

const word = words[Math.floor(Math.random()*words.length)]

const impostorIndex = Math.floor(Math.random()*players.length)

players.forEach((p,i)=>{

if(i === impostorIndex)
p.emit("role", null)
else
p.emit("role", word)

})

}

server.listen(3000, () => {
console.log("Server running on port 3000")
})