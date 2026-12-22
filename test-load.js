import http from "k6/http"
import check from "k6"

const BASE_URL = 'http://localhost:3030'

export const options = {
    startVUs: 0,
    stages: [
        { duration : '15s', target : 50},
        { duration : '50s', target : 50},
        { duration : '15s', target : 0}
    ],
    thresholds: {
        http_req_duration: ['p(95)<250'],
        http_req_failed: ['rate<0.02']
    }
}

export default function (){
    const res = http.get(`${BASE_URL}/games`)
    // check(res, {
    //     'status: 201' : (r) => r.status === 201
    // })
}