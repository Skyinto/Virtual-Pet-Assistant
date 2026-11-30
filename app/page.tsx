"use client";
import { useState, useEffect, useReducer, useRef } from "react";
import Image from "next/image";
type PetState = {
  hunger: number;
  health: number;
  sleep: boolean;
};

type Action =
  | { type: 'initialize'; payload: PetState }
  | { type: 'eat:inc' | 'eat:dec' | 'health:inc' | 'health:dec' | 'bathe:inc' | 'bathe:dec' | 'sleep' };

const initialState: PetState = {
  hunger: 100,
  health: 100,
  sleep: false,
};

export default function Home() {

  function reducer(state: PetState, action: Action): PetState {

    if (action.type === 'initialize') return action.payload;
    const [key, act] = action.type.split(":");
    const rnd = Math.floor(Math.random() * 6);
    let stateCopy = state;
    switch (key) {
      case 'eat': 
        stateCopy = { ...state, hunger: act === "inc" ? Math.min(100, state.hunger + rnd) : Math.max(0, state.hunger - rnd) };
        break;
      case 'health': stateCopy = { ...state, health: act === "inc" ? Math.min(100, state.health + rnd) : Math.max(0, state.health - rnd) };
      break;
      case 'sleep': stateCopy = { ...state, sleep: !state.sleep };
      break;
    }
    if (key === "eat" && act === "inc" && state.hunger + rnd > 100) {
      postData("health:dec");console.log(40)}
    return stateCopy;
  }

  const [petData, setPetData] = useState<PetState>(initialState);
  const [state, dispatch] = useReducer(reducer, initialState);
  const [ready, setReady] = useState(false);
  const [action, setAction] = useState<string>("");

  const petDataRef = useRef(petData);


  useEffect(() => {
    async function fetchData() {
      let res = await fetch("/api/get");
      const { pet: existingPet } = await res.json();
      let pet = existingPet as PetState | undefined;
      if (!pet) {
        res = await fetch("/api/post", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          }
        });
        ({ pet } = await res.json() as { pet: PetState });
        console.log(100)
      }
      if (!pet) throw new Error("Pet data not found");
      const data: PetState = pet;
      petDataRef.current = data;
      setPetData(data);
      dispatch({ type: 'initialize', payload: data });
      setReady(true);
    }
    fetchData();
  }, []);

  async function postData(name: "eat:inc" | "eat:dec" | "health:inc" | "health:dec" | "sleep") {

    const nextState = reducer(petDataRef.current, { type: name });
    petDataRef.current = nextState;
    dispatch({ type: name });
    setPetData(nextState);
    await fetch("/api/post", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(nextState)
    });
  }
  async function lost() {
    await fetch("/api/delete", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      }
    })
  }



  useEffect(() => {
    if (!ready) return;
    if (petDataRef.current.health <= 0 || petDataRef.current.hunger <= 0) {
      alert("Your pet has died, refresh the page to start over.");
      document.body.inert = true;
      lost();
    }

  }, [petData.health, petData.hunger, ready])
  useEffect(() => {
    if (!ready) return;
    const rngValues: number[] = [0,1,1,2,2,2];
    const actions = ["eat", "health", "sleep"] as const;
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;
    function rng(): number {
      return rngValues[Math.floor(Math.random() * rngValues.length)];
    }


    async function timers() {

      const cur = petDataRef.current;



      if (cur.hunger > 0) {
        await postData("eat:dec");
        if (cancelled) return;
      }

      const nextAction = actions[rng()];
      setAction(nextAction);
      if (petDataRef.current.sleep === false) {
        await postData("health:dec");
        if (cancelled) return;
      }
      if (nextAction === "eat") {
        await postData("eat:dec");
        await postData("health:inc");

      }
      else if (nextAction === "health") {
        await postData("health:dec");
      }
      if (nextAction === "sleep" && !petDataRef.current.sleep) {
        await postData("sleep");
        await postData("health:dec");
        if (cancelled) return;
      }
      if (cancelled) return;

      if (petDataRef.current.health <= 0 || petDataRef.current.hunger <= 0) {
        return;
      }
      const delayTime = 1000 * (Math.floor(Math.random() * 10) + 1);

      timeout = setTimeout(timers, delayTime);
    }
    timers();

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [ready]);

  const emote: { [key: string]: string } = {
    "eat": "hungry!",
    "health": "tired!",
    "sleep": "sleepy!"
  }
  return (
    <>
    <br/>
      <h1 className="text-center text-3xl font-bold">Pet Simulator</h1>
      <br />
      <br />
      <h1 className="text-center text-3xl font-bold-100">His name is <span contentEditable>Fluffy</span>, take care of (him? her?)!</h1>
      <br />
      <Image src="/health.webp" width={50} height={50} alt="Fluffy" className="w-64 h-64 mx-auto" />
      <br />
      <div className="text-center text-2xl">
        <h3>Health: {petData.health}</h3>
        <h3>Hunger: {petData.hunger}</h3>
        <h3>Status: {petData.health > 0 && petData.hunger > 0 ? "alive" : "dead"}</h3>
      </div>
      <br />
      <h2 className="text-center text-xl">I am {emote[action]}</h2>
      <br/>
      <br/>
      <div className="buttons text-center space-x-4">
        <button name="eat" onClick={() => postData("eat:inc")} className="bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-medium px-5 py-2.5 rounded-lg shadow-sm hover:shadow transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2">Eat</button>
        <button name="health" onClick={() => Math.floor(Math.random() * 4) == 4 ? () => { postData("health:inc"); postData("eat:inc") } : ""} className="bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-medium px-5 py-2.5 rounded-lg shadow-sm hover:shadow transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2">Exercise</button>
        <button name="sleep" onClick={() => postData("sleep")} className="bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-medium px-5 py-2.5 rounded-lg shadow-sm hover:shadow transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2">Sleep</button>
      </div>
    <br/>
    </>
  );
}