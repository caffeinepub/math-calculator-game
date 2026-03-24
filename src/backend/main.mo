import Time "mo:core/Time";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";

actor {
  type HighScoreEntry = {
    level : Nat;
    score : Nat;
    timestamp : Time.Time;
  };

  module HighScoreEntry {
    public func compare(entry1 : HighScoreEntry, entry2 : HighScoreEntry) : Order.Order {
      switch (Int.compare(entry1.score, entry2.score)) {
        case (#equal) { Int.compare(entry1.level, entry2.level) };
        case (order) { order };
      };
    };
  };

  func validateLevel(level : Nat) {
    if (level < 1 or level > 10) {
      Runtime.trap("Level must be between 1 and 10");
    };
  };

  let highScores = Map.empty<Nat, HighScoreEntry>();

  public shared ({ caller }) func saveHighScore(level : Nat, score : Nat) : async () {
    validateLevel(level);
    let newEntry : HighScoreEntry = {
      level;
      score;
      timestamp = Time.now();
    };
    switch (highScores.get(level)) {
      case (null) { highScores.add(level, newEntry) };
      case (?existingEntry) {
        if (score > existingEntry.score) {
          highScores.add(level, newEntry);
        };
      };
    };
  };

  public query ({ caller }) func getHighScore(level : Nat) : async ?HighScoreEntry {
    validateLevel(level);
    highScores.get(level);
  };

  public query ({ caller }) func getAllHighScores() : async [HighScoreEntry] {
    highScores.values().toArray().sort();
  };
};
