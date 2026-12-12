async function getRaces() {
  const response = await fetch("https://api.odcloud.kr/api")
  return await response.json();
}

export default async function Race() {
  const raceData = await getRaces();
  const races = raceData.data

  return (
    <ul>
      {races.map((race, index) => (
        <li key={index}>{race.대회명}, {race.대회장소}</li>
      ))}
    </ul>
  );
}
