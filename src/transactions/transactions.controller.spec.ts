import { Test, TestingModule } from "@nestjs/testing";
import { TransactionsService } from "./transactions.service";
import { TransactionsController } from "./transactions.controller";
import request from 'supertest';
import { UsersModule } from "../users/users.module";
import { GamesModule } from "../games/games.module";
import { GameKeyModule } from "../game-key/game-key.module";
import { DatabaseModule } from "../database/database.module";
import { INestApplication } from "@nestjs/common";
import { TransactionsModule } from "./transactions.module";
import { SqliteService } from "../database/sqlite.service";
import { UsersService } from "../users/users.service";
import { GamesService } from "../games/games.service";
import { GameKeyService } from "../game-key/game-key.service";

describe('purchase workflow', () => {
    let app : INestApplication
    let sqlite: SqliteService = new SqliteService()
    let usersService: UsersService = new UsersService(sqlite)
    let gameService: GamesService = new GamesService(sqlite, usersService)
    let gameKeyService: GameKeyService = new GameKeyService(sqlite, usersService)
    let trservice: TransactionsService = new TransactionsService(sqlite, usersService, gameService, gameKeyService)

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [
                UsersModule,
                GamesModule,
                GameKeyModule,
                DatabaseModule,
                TransactionsModule
            ],
            controllers: [TransactionsController],
            providers: [
                TransactionsService
            ],
            exports: [
                TransactionsService
            ]
        }).compile()

        // sqlite = module.get(SqliteService)
        // usersService = module.get(UsersService)
        // gamesService = module.get(GamesService)
        // gameKeyService = module.get(GameKeyService)
        // trservice = module.get(TransactionsService)

        app = module.createNestApplication()
        await app.init()
    })

    it('should return 201', async () => {   
        const body = {userId: 1, gameId: 1}
        const response = await request(app.getHttpServer())
        .post('/transactions/purchase')
        .send(body)
        .expect(201)
        
        console.log(response.body)

        

        await app.close()
    })

    it('out of stock', async() => {
        const body = {userId: 2, gameId: 1}
        const response = await request(app.getHttpServer())
        .post('/transactions/purchase')
        .send(body)
        .expect(400)
        
        console.log(response.body)

        // const transactions = trservice.getTransactionsByUserId(1)
        // console.log(transactions)
        // let curtr: any
        // let key_code = response.body.key

        // for(let i = 0 ; i < transactions.length ; i++){
        //     if(transactions[i].key.keyCode == key_code){
        //         curtr = transactions[i]
        //         break;
        //     }
        // }
        // const gamekey = await gameKeyService.getKeyById(curtr.key.key_code)
        // console.log(curtr)
        await app.close()
    })
    
    it('invalid game',async () => {
        const body = {userId: 1, gameId: 999}
        const response = await request(app.getHttpServer())
        .post('/transactions/purchase')
        .send(body)
        .expect(404)

        console.log(response.body)
        await app.close()
    })
})