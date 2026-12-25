import {version,type Turn} from '../domain/records.ts'

// Deliberately separate the service's issued run from a local save or PB.
// A future adapter authenticates through the host, not a playerId from a save.
export type WindowId = string
export type Board = {key:'tower-week';period:WindowId;stageId:'1-6'}
export interface Ticket {
  source:'server'
  board:Board
  runId:string
  ruleVersion:string
  expiresAt:number
}
export type Receipt={runId:string;rank:number;points:number}
export type Standing={alias:string;rank:number;points:number}
export interface RankingPort {
  identity():Promise<{publicAlias:string;accountId:string}>
  issue(board:Board):Promise<Ticket>
  submit(input:{ticket:Ticket;idempotencyKey:string;turns:Turn[];proofIds:string[]}):Promise<Receipt>
  read(board:Board,cursor?:string):Promise<{entries:Standing[];next?:string}>
}
// Proof references must come from server-validated moves. No question, answer,
// score or learning history is serialized by this path.
export function rankedRun(service:RankingPort, ticket:Ticket) {
  const pending=new Map<string,Promise<Receipt>>()
  return (turns:Turn[],proofIds:string[],now:number)=>{
    if(ticket.source!=='server'||ticket.ruleVersion!==version||!ticket.runId||!ticket.board.period||
      ticket.board.key!=='tower-week'||ticket.board.stageId!=='1-6'||!Number.isFinite(ticket.expiresAt)||now>=ticket.expiresAt||
      !turns.length||turns[turns.length-1].fog!==0||turns.length!==proofIds.length||proofIds.some(k=>!k)||
      new Set(proofIds).size!==proofIds.length)throw Error('INVALID_CHALLENGE')
    const key=ticket.runId
    if(!pending.has(key)){
      const safe=turns.map(({active,skill,incoming,health,fog})=>({active,skill,incoming,health,fog}))
      pending.set(key,service.submit({ticket,idempotencyKey:key,turns:safe,proofIds:[...proofIds]})
        .catch(err=>{pending.delete(key);throw err}))
    }
    return pending.get(key)!
  }
}
