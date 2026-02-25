import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import List "mo:core/List";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";



actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var nextTruckId = 1;
  var nextCertificateId = 1;
  var nextQuoteId = 1;

  public type Role = {
    #admin;
    #customer;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
    role : Role;
  };

  public type User = {
    id : Principal;
    name : Text;
    email : Text;
    role : Role;
  };

  public type Truck = {
    id : Nat;
    userId : Principal;
    truckNumber : Text;
    model : Text;
    registrationDate : Int;
    ownerName : Text;
    otherDetails : Text;
    engineNumber : Text;
    chassisNumber : Text;
    registrationNumber : Text;
    insurancePolicyNumber : Text;
    insuranceExpiryDate : Int;
  };

  public type Certificate = {
    id : Nat;
    truckId : Nat;
    certificateName : Text;
    fileData : Blob;
    uploadedAt : Int;
    isActive : Bool;
  };

  public type InsuranceType = {
    #new;
    #renewal;
  };

  public type QuoteStatus = {
    #pending;
    #approved : Nat;
    #rejected : Text;
  };

  public type InsuranceQuote = {
    id : Nat;
    userId : Principal;
    truckId : Nat;
    insuranceType : InsuranceType;
    status : QuoteStatus;
    remarks : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let users = Map.empty<Principal, User>();
  let trucks = Map.empty<Nat, Truck>();
  let certificates = Map.empty<Nat, Certificate>();
  let quotes = Map.empty<Nat, InsuranceQuote>();

  // ── Authorization helpers ─────────────────────────────────────────

  func verifyAdmin(caller : Principal) {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Admins only");
    };
  };

  func verifyUser(caller : Principal) {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can perform this action");
    };
  };

  // ── User Profile Management ───────────────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // ── User Management (Admin) ───────────────────────────────────────

  public query ({ caller }) func getAllUsers() : async [User] {
    verifyAdmin(caller);
    users.values().toArray();
  };

  public shared ({ caller }) func deleteUser(userId : Principal) : async () {
    verifyAdmin(caller);
    users.remove(userId);
    userProfiles.remove(userId);
  };

  // ── Truck Management ──────────────────────────────────────────────

  public shared ({ caller }) func createTruck(
    userId : Principal,
    truckNumber : Text,
    model : Text,
    registrationDate : Int,
    ownerName : Text,
    otherDetails : Text,
    engineNumber : Text,
    chassisNumber : Text,
    registrationNumber : Text,
    insurancePolicyNumber : Text,
    insuranceExpiryDate : Int
  ) : async Nat {
    verifyAdmin(caller);
    let id = nextTruckId;
    let truck : Truck = {
      id;
      userId;
      truckNumber;
      model;
      registrationDate;
      ownerName;
      otherDetails;
      engineNumber;
      chassisNumber;
      registrationNumber;
      insurancePolicyNumber;
      insuranceExpiryDate;
    };
    trucks.add(id, truck);
    nextTruckId += 1;
    id;
  };

  public shared ({ caller }) func updateTruck(
    truckId : Nat,
    truckNumber : Text,
    model : Text,
    registrationDate : Int,
    ownerName : Text,
    otherDetails : Text,
    engineNumber : Text,
    chassisNumber : Text,
    registrationNumber : Text,
    insurancePolicyNumber : Text,
    insuranceExpiryDate : Int
  ) : async () {
    verifyAdmin(caller);
    switch (trucks.get(truckId)) {
      case (null) { Runtime.trap("Truck not found") };
      case (?truck) {
        let updatedTruck : Truck = {
          truck with
          truckNumber;
          model;
          registrationDate;
          ownerName;
          otherDetails;
          engineNumber;
          chassisNumber;
          registrationNumber;
          insurancePolicyNumber;
          insuranceExpiryDate;
        };
        trucks.add(truckId, updatedTruck);
      };
    };
  };

  public shared ({ caller }) func deleteTruck(truckId : Nat) : async () {
    verifyAdmin(caller);
    if (not trucks.containsKey(truckId)) {
      Runtime.trap("Truck not found");
    };
    trucks.remove(truckId);
  };

  public query ({ caller }) func getUserTrucks(userId : Principal) : async [Truck] {
    if (userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own trucks");
    };
    let result = List.empty<Truck>();
    for (truck in trucks.values()) {
      if (truck.userId == userId) { result.add(truck) };
    };
    result.toArray();
  };

  public query ({ caller }) func getAllTrucks() : async [Truck] {
    verifyAdmin(caller);
    trucks.values().toArray();
  };

  public query ({ caller }) func getTruck(truckId : Nat) : async ?Truck {
    switch (trucks.get(truckId)) {
      case (null) { null };
      case (?truck) {
        if (truck.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own truck");
        };
        ?truck;
      };
    };
  };

  // ── Certificate Management ────────────────────────────────────────

  public shared ({ caller }) func uploadCertificate(
    truckId : Nat,
    certificateName : Text,
    fileData : Blob
  ) : async Nat {
    verifyAdmin(caller);
    switch (trucks.get(truckId)) {
      case (null) { Runtime.trap("Truck not found") };
      case (_) {};
    };
    // Mark all previous certificates for this truck as inactive
    for ((certId, cert) in certificates.entries()) {
      if (cert.truckId == truckId and cert.isActive) {
        let updatedCert : Certificate = { cert with isActive = false };
        certificates.add(certId, updatedCert);
      };
    };
    let id = nextCertificateId;
    let certificate : Certificate = {
      id;
      truckId;
      certificateName;
      fileData;
      uploadedAt = 0;
      isActive = true;
    };
    certificates.add(id, certificate);
    nextCertificateId += 1;
    id;
  };

  public query ({ caller }) func getTruckCertificates(truckId : Nat) : async [Certificate] {
    // Verify the caller owns the truck or is admin
    switch (trucks.get(truckId)) {
      case (null) { Runtime.trap("Truck not found") };
      case (?truck) {
        if (truck.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view certificates for your own trucks");
        };
      };
    };
    let result = List.empty<Certificate>();
    for (cert in certificates.values()) {
      if (cert.truckId == truckId and cert.isActive) {
        result.add(cert);
      };
    };
    result.toArray();
  };

  public query ({ caller }) func getAllCertificates() : async [Certificate] {
    verifyAdmin(caller);
    certificates.values().toArray();
  };

  // ── Insurance Quotation System ────────────────────────────────────

  public shared ({ caller }) func submitQuotationRequest(
    truckId : Nat,
    insuranceType : InsuranceType,
    remarks : Text
  ) : async Nat {
    // Only authenticated users (not guests) can submit quotation requests
    verifyUser(caller);
    switch (trucks.get(truckId)) {
      case (null) { Runtime.trap("Truck does not exist") };
      case (?truck) {
        // Users can only submit quotations for their own trucks
        if (truck.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only submit quotations for your own trucks");
        };
      };
    };
    let id = nextQuoteId;
    let quote : InsuranceQuote = {
      id;
      userId = caller;
      truckId;
      insuranceType;
      status = #pending;
      remarks;
    };
    quotes.add(id, quote);
    nextQuoteId += 1;
    id;
  };

  public shared ({ caller }) func approveQuotation(quoteId : Nat, premium : Nat, remarks : Text) : async () {
    verifyAdmin(caller);
    switch (quotes.get(quoteId)) {
      case (null) { Runtime.trap("Quote not found") };
      case (?quote) {
        let updatedQuote : InsuranceQuote = {
          quote with
          status = #approved(premium);
          remarks;
        };
        quotes.add(quoteId, updatedQuote);
      };
    };
  };

  public shared ({ caller }) func rejectQuotation(quoteId : Nat, reason : Text) : async () {
    verifyAdmin(caller);
    switch (quotes.get(quoteId)) {
      case (null) { Runtime.trap("Quote not found") };
      case (?quote) {
        let updatedQuote : InsuranceQuote = {
          quote with
          status = #rejected(reason);
        };
        quotes.add(quoteId, updatedQuote);
      };
    };
  };

  public query ({ caller }) func getUserQuotes(userId : Principal) : async [InsuranceQuote] {
    if (userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own quotes");
    };
    let result = List.empty<InsuranceQuote>();
    for (quote in quotes.values()) {
      if (quote.userId == userId) { result.add(quote) };
    };
    result.toArray();
  };

  public query ({ caller }) func getAllQuotes() : async [InsuranceQuote] {
    verifyAdmin(caller);
    quotes.values().toArray();
  };

  // Stripe integration
  var configuration : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    configuration != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    configuration := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (configuration) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
