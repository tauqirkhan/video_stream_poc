import express from "express"
import multer from "multer"
import cors from "cors"
import { v4 as uuidv4 } from "uuid"
import path from "path"
import fs, { stat } from "fs"
import { exec } from "child_process" // watch out and try to never use it on servers
import { error } from "console"
import { stderr, stdin, stdout } from "process"

const app = express()

const storage = multer.diskStorage({
    destination: function(req, file, cb){
        cb(null, "./uploads")
    },
    filename: function(req, file, cb){
        cb(
            null, 
            file.fieldname + "-" + uuidv4() + path.extname(file.originalname)
        )
    }
})

// multer configuration
const upload = multer({storage: storage})

app.use(
    cors({
        origin: [
            "http://localhost:3000", 
            "http://localhost:5173"
        ],
        credentials: true
    })
)

app.use((req, res, next) => {
    res.header(
        "Access-Control-Allow-Headers",
        "Origin, X-Requested-With, Content-Type, Accept"
    ),
    next()
})

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use("/uploads", express.static("uploads"))

app.get("/", (req, res) => {
    res.json({
        message: "Hello World!!!"
    })
})

app.post("/upload", upload.single('file'), function(req, res){
    const lessonId = uuidv4()
    const videoPath = req.file.path
    const outputPath = `./uploads/courses/${lessonId}`
    const hlsPath = `${outputPath}/index.m3u8`

    console.log("hlsPath: ", hlsPath)

    if(!fs.existsSync(outputPath)){
        fs.mkdirSync(outputPath, {recursive: true})
    }

    //ffmpeg
    const ffmpegCommand = `ffmpeg -i ${videoPath} -codec:v libx264 -codec:a aac -hls_time 10 -hls_playlist_type vod -hls_segment_filename "${outputPath}/segment%03d.ts" -start_number 0 ${hlsPath}`

    // No queue as this is POC (Proof Of Concept)
    // Not to be strictly used in production
    // This should be executed as lambda on services like AWS
    // As they took many time
    exec(ffmpegCommand, (error, stdout, stderr) => {
        if(error) {
            console.log(`exec error: ${error}`)
        }

        console.log("stdout: ", stdout)
        console.log("stderr: ", stderr)

        // this is the file we have to store on cloud in production
        const videoUrl = `http://localhost:8000/uploads/courses/${lessonId}/index.m3u8`

        res.json({
            message: "Video Converted To HLS Format",
            videoUrl: videoUrl,
            status: 200
        })
    })
})

app.listen(8000, () => {
    console.log("App is listening at port 3000...")
})