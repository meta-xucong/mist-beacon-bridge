import type {Game} from '../domain/model.ts'
import type {Paint} from '../ui/paint.ts'
export interface Honors {
  stage(table:IDBObjectStore,before:Game,after:Game):void
  listen(fn:(wear:number)=>void):void
  opened(game:Game):void
  committed(game:Game):void
  open(fn?:(target:number)=>void):void
}
export function createHonors(images:Paint['images'],space:string):Honors
