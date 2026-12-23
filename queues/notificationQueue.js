import { Queue } from 'bullmq';

const notificationQueue = new Queue(
    "notification",{
        connection:{
            host:'127.0.0.1',
            port:6379,
        }
    }
)

export default notificationQueue;