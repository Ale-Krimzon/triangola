import { Lupo } from "./Lupo.js";
import { cammina } from "../js/motore/campo.js";

export class Orso extends Lupo
{
constructor(campo,pos,azimut)
{
super(campo,pos,azimut);
this.campo=campo;
this.pos=pos;
this.azimut=azimut;
this.azimut=this.Normalizza(this.azimut);
this.nome="orso";
this.icona="🐻";
this.metri=0;
}



}
