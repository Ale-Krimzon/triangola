

import { cammina } from "../js/motore/campo.js";

export class Lupo
{
constructor(campo,pos,azimut)
{
this.campo=campo;
this.pos=pos;
this.azimut=azimut;
this.azimut=this.Normalizza(this.azimut);
this.nome="lupo";
this.icona="🐺";
this.metri=0;
}

get Pos()
{
  let Pos=this.pos;
  return Pos;
}

getPosx()
{
  return this.Pos.x;
}

getPosy()
{
  return this.Pos.y;
}

Normalizza(gradi)
{
let norma=((gradi%360)+360)%360;
return norma;
}

Avanza(azimut=0,metri=0)
{
this.azimut=azimut;
this.metri=metri;
this.azimut=this.Normalizza(this.azimut);
const avanzamento=cammina(this.campo,this.pos,this.azimut,this.metri);
this.pos=avanzamento.pos;
return avanzamento;
}

Ruota(gradi = 0)
{
  this.azimut+=gradi;
  this.azimut=this.Normalizza(this.azimut);
  return this.azimut;
}

Punta(azimut=this.azimut)
{
  this.azimut=azimut;
   this.azimut=this.Normalizza(this.azimut);
   return this.azimut;
}

Insegui(azimut=0,metri=0)
{
  this.Punta(azimut);
  const avanzamento=this.Avanza(azimut,metri);
  const urto = avanzamento.urto;
  let inseguimento=avanzamento;
  if(urto)
  {
  this.Ruota(90);
  inseguimento=this.Avanza(this.azimut,metri);
  if(inseguimento.urto)
  {
  this.Ruota(-180);
  inseguimento=this.Avanza(this.azimut,metri);
  }
  }
  return inseguimento;
}



}
